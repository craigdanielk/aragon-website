-- Aragon content store: the only way to write.
-- Rollback: supabase/rollbacks/20261222201100_aragon_content_functions.down.sql
--
-- Human actions take the session token and the database resolves it to a person
-- and role itself. Opening a session needs the person's password-derived key,
-- so holding the shared service key is not enough to approve or publish.
-- The engine's two functions take no session and can only create drafts.
--
-- Errors are raised as 'aragon:<code>'; the site maps codes to plain messages.

begin;

create function public.aragon_audit(
  p_user public.aragon_admin_users, p_name text, p_action text, p_post uuid, p_revision uuid, p_detail jsonb
) returns void language sql set search_path = '' as $$
  insert into public.aragon_audit_log (actor_user_id, actor_name, action, post_id, revision_id, content_hash, detail)
  values (p_user.id, coalesce(p_user.display_name, p_name), p_action, p_post, p_revision,
          (select content_hash from public.aragon_post_revisions where id = p_revision), coalesce(p_detail, '{}'::jsonb))
$$;

-- ---------------------------------------------------------------------------
-- Sessions
-- ---------------------------------------------------------------------------
create function public.aragon_session_user(p_token text, p_role text) returns public.aragon_admin_users
language plpgsql stable security definer set search_path = '' as $$
declare u public.aragon_admin_users;
begin
  select a.* into u
  from public.aragon_admin_sessions s join public.aragon_admin_users a on a.id = s.user_id
  where s.token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
    and s.expires_at > now() and a.disabled_at is null;
  if u.id is null then raise exception 'aragon:no_session'; end if;
  if p_role = 'owner' and u.role <> 'owner' then raise exception 'aragon:forbidden'; end if;
  return u;
end $$;

create function public.aragon_whoami(p_token text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', a.id, 'email', a.email, 'name', a.display_name, 'role', a.role, 'expires_at', s.expires_at)
  from public.aragon_admin_sessions s join public.aragon_admin_users a on a.id = s.user_id
  where s.token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
    and s.expires_at > now() and a.disabled_at is null
$$;

-- Limits, over 15 minutes: 5 failures for one address from one place, 20 from
-- one place, 50 for one address from anywhere.
create function public.aragon_sign_in(p_email text, p_verifier text, p_token text, p_ip_hash text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_ip    text := left(coalesce(p_ip_hash, 'unknown'), 64);
  v_from  timestamptz := now() - interval '15 minutes';
  u       public.aragon_admin_users;
begin
  if length(v_email) not between 3 and 254 or length(coalesce(p_token, '')) < 40 then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;
  -- Guesses arriving together are counted one after another.
  perform pg_advisory_xact_lock(hashtext('aragon_sign_in_email'), hashtext(v_email));
  perform pg_advisory_xact_lock(hashtext('aragon_sign_in_ip'), hashtext(v_ip));

  if (select count(*) from public.aragon_sign_in_attempts where email = v_email and ip_hash = v_ip and not succeeded and at > v_from) >= 5
     or (select count(*) from public.aragon_sign_in_attempts where ip_hash = v_ip and not succeeded and at > v_from) >= 20
     or (select count(*) from public.aragon_sign_in_attempts where email = v_email and not succeeded and at > v_from) >= 50 then
    return jsonb_build_object('ok', false, 'reason', 'locked');
  end if;

  select * into u from public.aragon_admin_users
  where email = v_email and disabled_at is null
    and verifier_hash = encode(sha256(convert_to(coalesce(p_verifier, ''), 'UTF8')), 'hex');

  insert into public.aragon_sign_in_attempts (email, ip_hash, succeeded) values (v_email, v_ip, u.id is not null);
  delete from public.aragon_sign_in_attempts where at < now() - interval '30 days';
  delete from public.aragon_admin_sessions where expires_at < now();

  if u.id is null then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  insert into public.aragon_admin_sessions (token_hash, user_id, expires_at)
  values (encode(sha256(convert_to(p_token, 'UTF8')), 'hex'), u.id, now() + interval '12 hours');
  update public.aragon_admin_users set last_sign_in_at = now() where id = u.id;
  perform public.aragon_audit(u, null, 'signed_in', null, null, null);
  return jsonb_build_object('ok', true, 'name', u.display_name, 'role', u.role);
end $$;

create function public.aragon_sign_out(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.aragon_admin_sessions
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'UTF8')), 'hex')
$$;

-- Run by the database owner in the SQL editor; no API role may call it.
-- Running it again changes the name, role or password and ends open sessions.
create function public.aragon_set_admin_user(p_email text, p_name text, p_role text, p_verifier_hash text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare u public.aragon_admin_users;
begin
  insert into public.aragon_admin_users (email, display_name, role, verifier_hash)
  values (lower(btrim(p_email)), p_name, p_role, p_verifier_hash)
  on conflict (email) do update set display_name = excluded.display_name, role = excluded.role,
    verifier_hash = excluded.verifier_hash, disabled_at = null, updated_at = now()
  returning * into u;
  delete from public.aragon_admin_sessions where user_id = u.id;
  perform public.aragon_audit(null, 'database owner', 'admin_user_set', null, null,
                              jsonb_build_object('user_id', u.id, 'role', u.role));
  return u.id;
end $$;

-- ---------------------------------------------------------------------------
-- Content
-- ---------------------------------------------------------------------------
-- Internal: adds a revision and makes it the working copy.
create function public.aragon_add_revision(
  p_post uuid, p_content jsonb, p_user public.aragon_admin_users, p_name text, p_import_hash text, p_note text
) returns public.aragon_post_revisions language plpgsql set search_path = '' as $$
declare r public.aragon_post_revisions;
begin
  insert into public.aragon_post_revisions (
    post_id, revision_no, title, excerpt, pillar, tags, author_type, agent_slug, stream, body,
    hero_image, og_image, win, post_date, content_hash, import_hash, change_note, created_by, created_by_name)
  values (
    p_post,
    (select coalesce(max(revision_no), 0) + 1 from public.aragon_post_revisions where post_id = p_post),
    btrim(p_content ->> 'title'), btrim(coalesce(p_content ->> 'excerpt', '')), p_content ->> 'pillar',
    coalesce((select array_agg(t.v order by t.n)
              from jsonb_array_elements_text(coalesce(p_content -> 'tags', '[]'::jsonb)) with ordinality t (v, n)), '{}'),
    p_content ->> 'author_type', nullif(p_content ->> 'agent', ''), nullif(p_content ->> 'stream', ''),
    -- Browsers submit CRLF; storing it would make every save look like an edit.
    replace(p_content ->> 'body', E'\r\n', E'\n'),
    nullif(p_content ->> 'hero_image', ''), nullif(p_content ->> 'og_image', ''),
    coalesce((p_content ->> 'win')::boolean, false), nullif(p_content ->> 'post_date', '')::date,
    '', p_import_hash, nullif(btrim(coalesce(p_note, '')), ''), p_user.id, coalesce(p_user.display_name, p_name))
  returning * into r;
  return r;
end $$;

create function public.aragon_create_post(p_token text, p_slug text, p_content jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  u public.aragon_admin_users := public.aragon_session_user(p_token, 'editor');
  v_post uuid;
  r public.aragon_post_revisions;
begin
  insert into public.aragon_posts (slug, source) values (p_slug, 'admin')
  on conflict (slug) do nothing returning id into v_post;
  if v_post is null then raise exception 'aragon:slug_taken'; end if;
  r := public.aragon_add_revision(v_post, p_content, u, null, null, null);
  update public.aragon_posts set current_revision_id = r.id where id = v_post;
  perform public.aragon_audit(u, null, 'created', v_post, r.id, null);
  return v_post;
end $$;

-- Saving the same content again changes nothing. Editing an approved or live
-- post returns it to in_review; the live version stays up until replaced.
create function public.aragon_save_revision(
  p_token text, p_post uuid, p_expected_revision uuid, p_content jsonb, p_note text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  u public.aragon_admin_users := public.aragon_session_user(p_token, 'editor');
  p public.aragon_posts;
  r public.aragon_post_revisions;
  v_status text;
begin
  select * into p from public.aragon_posts where id = p_post for update;
  if p.id is null then raise exception 'aragon:not_found'; end if;
  if p.current_revision_id is distinct from p_expected_revision then raise exception 'aragon:stale'; end if;
  if p.status = 'archived' then raise exception 'aragon:archived'; end if;

  begin
    r := public.aragon_add_revision(p.id, p_content, u, null, null, p_note);
    if r.content_hash = (select content_hash from public.aragon_post_revisions where id = p.current_revision_id) then
      raise exception 'aragon:unchanged';
    end if;
  exception when raise_exception then
    if sqlerrm <> 'aragon:unchanged' then raise; end if;
    return jsonb_build_object('changed', false, 'status', p.status, 'revision_id', p.current_revision_id);
  end;

  v_status := case when p.status in ('approved', 'published') then 'in_review' else p.status end;
  update public.aragon_posts set current_revision_id = r.id, status = v_status where id = p.id;
  perform public.aragon_audit(u, null, 'edited', p.id, r.id, jsonb_build_object('from', p.status, 'to', v_status));
  return jsonb_build_object('changed', true, 'status', v_status, 'revision_id', r.id);
end $$;

-- p_expected_revision and p_expected_hash are what the person had on screen.
create function public.aragon_move_post(
  p_token text, p_post uuid, p_action text, p_expected_revision uuid, p_expected_hash text, p_note text
) returns text language plpgsql security definer set search_path = '' as $$
declare
  u public.aragon_admin_users := public.aragon_session_user(
    p_token, case when p_action in ('submit', 'restore') then 'editor' else 'owner' end);
  p public.aragon_posts;
  v_hash text;
  v_status text;
begin
  select * into p from public.aragon_posts where id = p_post for update;
  if p.id is null then raise exception 'aragon:not_found'; end if;
  select content_hash into v_hash from public.aragon_post_revisions where id = p.current_revision_id;
  if p.current_revision_id is distinct from p_expected_revision or v_hash is distinct from p_expected_hash then
    raise exception 'aragon:stale';
  end if;

  if p_action = 'submit' and p.status = 'draft' then
    v_status := 'in_review';
    update public.aragon_posts set status = v_status where id = p.id;
  elsif p_action = 'approve' and p.status = 'in_review' then
    v_status := 'approved';
    insert into public.aragon_post_decisions (post_id, revision_id, content_hash, decision, note, decided_by, decided_by_name)
    values (p.id, p.current_revision_id, v_hash, 'approved', nullif(btrim(coalesce(p_note, '')), ''), u.id, u.display_name);
    update public.aragon_posts set status = v_status where id = p.id;
  elsif p_action = 'send_back' and p.status in ('in_review', 'approved') then
    if length(btrim(coalesce(p_note, ''))) = 0 then raise exception 'aragon:note_required'; end if;
    v_status := 'draft';
    insert into public.aragon_post_decisions (post_id, revision_id, content_hash, decision, note, decided_by, decided_by_name)
    values (p.id, p.current_revision_id, v_hash, 'sent_back', btrim(p_note), u.id, u.display_name);
    update public.aragon_posts set status = v_status where id = p.id;
  elsif p_action = 'publish' then
    if p.status <> 'approved' or not public.aragon_is_approved(p.current_revision_id) then
      raise exception 'aragon:not_approved';
    end if;
    v_status := 'published';
    update public.aragon_posts set status = v_status, live_revision_id = current_revision_id,
      published_at = now(), first_published_at = coalesce(first_published_at, now()) where id = p.id;
  elsif p_action = 'unpublish' and p.live_revision_id is not null then
    v_status := 'archived';
    -- A correction may be in progress; take the live version down either way.
    update public.aragon_posts set status = v_status, live_revision_id = null where id = p.id;
  elsif p_action = 'archive' and p.live_revision_id is null and p.status <> 'archived' then
    v_status := 'archived';
    update public.aragon_posts set status = v_status where id = p.id;
  elsif p_action = 'restore' and p.status = 'archived' then
    v_status := 'draft';
    update public.aragon_posts set status = v_status where id = p.id;
  else
    raise exception 'aragon:transition_not_allowed' using detail = coalesce(p_action, '') || ' from ' || p.status;
  end if;

  perform public.aragon_audit(u, null, p_action, p.id, p.current_revision_id,
    jsonb_strip_nulls(jsonb_build_object('from', p.status, 'to', v_status, 'note', nullif(btrim(coalesce(p_note, '')), ''))));
  return v_status;
end $$;

create function public.aragon_save_agent(
  p_token text, p_slug text, p_name text, p_role text, p_bio text, p_persona text, p_enabled boolean
) returns void language plpgsql security definer set search_path = '' as $$
declare u public.aragon_admin_users := public.aragon_session_user(p_token, 'owner');
begin
  insert into public.aragon_agents (slug, name, role, bio, persona, enabled, updated_by)
  values (p_slug, btrim(p_name), btrim(coalesce(p_role, '')), replace(coalesce(p_bio, ''), E'\r\n', E'\n'),
          replace(coalesce(p_persona, ''), E'\r\n', E'\n'), coalesce(p_enabled, true), u.id)
  on conflict (slug) do update set name = excluded.name, role = excluded.role, bio = excluded.bio,
    persona = excluded.persona, enabled = excluded.enabled, updated_by = excluded.updated_by, updated_at = now();
  perform public.aragon_audit(u, null, 'agent_saved', null, null, jsonb_build_object('agent', p_slug));
end $$;

create function public.aragon_add_media(p_token text, p_location text, p_alt text, p_kind text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  u public.aragon_admin_users := public.aragon_session_user(p_token, 'editor');
  v_id uuid;
begin
  insert into public.aragon_media (location, alt, kind, created_by) values (btrim(p_location), btrim(p_alt), p_kind, u.id)
  on conflict (location) do update set alt = excluded.alt, kind = excluded.kind returning id into v_id;
  perform public.aragon_audit(u, null, 'media_saved', null, null, jsonb_build_object('location', btrim(p_location)));
  return v_id;
end $$;

-- ---------------------------------------------------------------------------
-- Imports: drafts only, no session
-- ---------------------------------------------------------------------------
-- Whatever status a package claims is ignored. A package seen before is a no-op
-- in any state, so replaying an old one can never undo newer work. New content
-- for a known slug becomes a new, unapproved version and replaces nothing.
create function public.aragon_import_story(p_package jsonb, p_package_hash text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  p public.aragon_posts;
  r public.aragon_post_revisions;
  v_current public.aragon_post_revisions;
  v_slug text := p_package ->> 'slug';
  v_created boolean := false;
  v_status text;
begin
  if (p_package #> '{redaction_report,passed}') is distinct from 'true'::jsonb
     or (p_package #> '{redaction_report,residual_matches}') is distinct from '0'::jsonb then
    raise exception 'aragon:redaction_not_passed';
  end if;
  if p_package_hash is null then raise exception 'aragon:invalid'; end if;
  if (p_package ->> 'agent') is not null
     and not exists (select 1 from public.aragon_agents a where a.slug = p_package ->> 'agent' and a.enabled) then
    raise exception 'aragon:unknown_agent';
  end if;

  insert into public.aragon_posts (slug, source, evidence, redaction_report)
  values (v_slug, 'engine', p_package -> 'evidence', p_package -> 'redaction_report')
  on conflict (slug) do nothing returning * into p;
  if p.id is not null then
    v_created := true;
  else
    select * into p from public.aragon_posts where slug = v_slug for update;
    if exists (select 1 from public.aragon_post_revisions where post_id = p.id and import_hash = p_package_hash) then
      return jsonb_build_object('result', 'unchanged', 'post_id', p.id, 'status', p.status);
    end if;
    if p.source <> 'engine' then raise exception 'aragon:slug_taken'; end if;
    select * into v_current from public.aragon_post_revisions where id = p.current_revision_id;
  end if;

  begin
    -- A package has no images, win mark or date, so those set in the desk stay.
    r := public.aragon_add_revision(p.id, p_package || jsonb_build_object(
           'hero_image', v_current.hero_image, 'og_image', v_current.og_image,
           'win', v_current.win, 'post_date', v_current.post_date),
         null, 'content engine', p_package_hash, null);
    -- The same words with new evidence are not a new version to review.
    if exists (
      select 1 from public.aragon_post_revisions v where v.post_id = p.id and v.id <> r.id
        and (v.title, v.excerpt, v.pillar, v.tags, v.author_type, v.agent_slug, v.stream, v.body)
            is not distinct from (r.title, r.excerpt, r.pillar, r.tags, r.author_type, r.agent_slug, r.stream, r.body)
    ) then
      raise exception 'aragon:unchanged';
    end if;
  exception when raise_exception then
    if sqlerrm <> 'aragon:unchanged' then raise; end if;
    return jsonb_build_object('result', 'unchanged', 'post_id', p.id, 'status', p.status);
  end;

  -- Once a person has touched the post, a new version waits for their review.
  -- Theirs stays in the history, and a live version stays live.
  v_status := case
    when p.status = 'archived' then 'archived'
    when p.status = 'draft'
      and not exists (select 1 from public.aragon_post_revisions where post_id = p.id and created_by is not null)
      and not exists (select 1 from public.aragon_post_decisions where post_id = p.id) then 'draft'
    else 'in_review' end;
  update public.aragon_posts set
    status = v_status,
    -- An archived post only gains a version in its history; it is not reopened.
    current_revision_id = case when v_status = 'archived' then current_revision_id else r.id end,
    evidence = p_package -> 'evidence', redaction_report = p_package -> 'redaction_report'
  where id = p.id;
  perform public.aragon_audit(null, 'content engine', 'imported', p.id, r.id,
                              jsonb_build_object('created', v_created, 'from', p.status, 'to', v_status));
  return jsonb_build_object('result', case when v_created then 'created' else 'updated' end, 'post_id', p.id, 'status', v_status);
end $$;

-- Existing MDX files. A slug that is already here is left alone.
create function public.aragon_import_mdx(p_slug text, p_content jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare v_post uuid; r public.aragon_post_revisions;
begin
  insert into public.aragon_posts (slug, source) values (p_slug, 'mdx') on conflict (slug) do nothing returning id into v_post;
  if v_post is null then return 'exists'; end if;
  r := public.aragon_add_revision(v_post, p_content, null, 'mdx import', null, null);
  update public.aragon_posts set current_revision_id = r.id where id = v_post;
  perform public.aragon_audit(null, 'mdx import', 'imported', v_post, r.id, null);
  return 'created';
end $$;

-- Slugs taken down on purpose, so an MDX file with the same slug stays hidden.
-- Only slugs that were already public are listed.
create function public.aragon_retired_slugs() returns setof text
language sql stable security definer set search_path = '' as $$
  select slug from public.aragon_posts
  where status = 'archived' and (first_published_at is not null or source = 'mdx')
$$;

-- ---------------------------------------------------------------------------
-- Who may call what
-- ---------------------------------------------------------------------------
revoke all on function
  public.aragon_audit(public.aragon_admin_users, text, text, uuid, uuid, jsonb),
  public.aragon_session_user(text, text), public.aragon_whoami(text),
  public.aragon_sign_in(text, text, text, text), public.aragon_sign_out(text),
  public.aragon_set_admin_user(text, text, text, text),
  public.aragon_add_revision(uuid, jsonb, public.aragon_admin_users, text, text, text),
  public.aragon_create_post(text, text, jsonb),
  public.aragon_save_revision(text, uuid, uuid, jsonb, text),
  public.aragon_move_post(text, uuid, text, uuid, text, text),
  public.aragon_save_agent(text, text, text, text, text, text, boolean),
  public.aragon_add_media(text, text, text, text),
  public.aragon_import_story(jsonb, text), public.aragon_import_mdx(text, jsonb),
  public.aragon_retired_slugs()
from public, anon, authenticated, service_role;

grant execute on function
  public.aragon_whoami(text), public.aragon_sign_in(text, text, text, text), public.aragon_sign_out(text),
  public.aragon_create_post(text, text, jsonb), public.aragon_save_revision(text, uuid, uuid, jsonb, text),
  public.aragon_move_post(text, uuid, text, uuid, text, text),
  public.aragon_save_agent(text, text, text, text, text, text, boolean),
  public.aragon_add_media(text, text, text, text),
  public.aragon_import_story(jsonb, text), public.aragon_import_mdx(text, jsonb)
to service_role;
grant execute on function public.aragon_retired_slugs() to anon, authenticated, service_role;

-- The agents already listed on the site (src/lib/agents.ts).
insert into public.aragon_agents (slug, name, role) values
  ('sovereign', 'SOVEREIGN', 'Sprint Planner & Orchestrator'),
  ('forge', 'FORGE', 'BRIEF Validator & Assignment Engine'),
  ('prism', 'PRISM', 'Routing Engine & Classifier'),
  ('scribe', 'SCRIBE', 'Documentation & Knowledge Writer'),
  ('compass', 'COMPASS', 'APQC Classification & Sequencing'),
  ('aragon', 'ARAGON', 'Content Engine & Publisher'),
  ('deliver', 'DELIVER', 'Demo Packaging & Deployment'),
  ('recon', 'RECON', 'Demand Signal Scanner'),
  ('lore', 'LORE', 'RAG Knowledge Librarian'),
  ('sage', 'SAGE', 'Research & Knowledge Ingestion'),
  ('kira', 'KIRA', 'E-Commerce Migration Orchestrator'),
  ('executor', 'EXECUTOR', 'General Task Executor'),
  ('planner', 'PLANNER', 'Long-Term Roadmap & Strategy'),
  ('verify', 'VERIFY', 'Quality Assurance & Validation'),
  ('heartbeat', 'HEARTBEAT', 'Notification & Alerting'),
  ('atlas', 'ATLAS', 'RAG Search & Memory Infrastructure'),
  ('meta-sovereign', 'META-SOVEREIGN', 'Client Onboarding & Agent Generation'),
  ('pulse', 'PULSE', 'Sprint Surface & Status Reporting');

notify pgrst, 'reload schema';

commit;
