-- Aragon content store: tables, rules and access.
-- Rollback: supabase/rollbacks/20261222100000_aragon_content_store.down.sql
--
-- This database is shared with other systems, so:
--   * every object is prefixed aragon_ and references nothing outside the prefix;
--   * new tables here receive full rights by default, so every right is revoked
--     from every API role (service_role included) and only named ones are granted.
--
-- Nobody writes these tables directly. All writes go through the functions in
-- the next migration; the triggers below hold the same rules for anyone who
-- reaches the tables another way (for example the SQL editor).

begin;

-- ---------------------------------------------------------------------------
-- People, sessions, sign-in throttling
-- ---------------------------------------------------------------------------
-- Not auth.users: an identity there is valid for the whole shared project.
create table public.aragon_admin_users (
  id              uuid primary key default gen_random_uuid(),
  email           text not null unique check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+$'),
  display_name    text not null check (length(display_name) between 1 and 80),
  role            text not null check (role in ('owner', 'editor')),
  -- sha256 of a scrypt-derived key. The password itself never reaches the database.
  verifier_hash   text not null check (verifier_hash ~ '^[0-9a-f]{64}$'),
  disabled_at     timestamptz,
  last_sign_in_at timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table public.aragon_admin_sessions (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  user_id    uuid not null references public.aragon_admin_users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);
create index aragon_admin_sessions_user_idx on public.aragon_admin_sessions (user_id);

-- One row per attempt, keyed on what was submitted, so an unknown address and
-- a real one are throttled identically.
create table public.aragon_sign_in_attempts (
  id        bigint generated always as identity primary key,
  email     text not null check (length(email) <= 254),
  ip_hash   text not null check (length(ip_hash) <= 64),
  succeeded boolean not null,
  at        timestamptz not null default now()
);
create index aragon_sign_in_attempts_email_idx on public.aragon_sign_in_attempts (email, at desc);
create index aragon_sign_in_attempts_ip_idx on public.aragon_sign_in_attempts (ip_hash, at desc);

-- ---------------------------------------------------------------------------
-- Media references and agents
-- ---------------------------------------------------------------------------
create table public.aragon_media (
  id         uuid primary key default gen_random_uuid(),
  location   text not null unique
             check (length(location) <= 500 and location ~ '^(/[A-Za-z0-9][A-Za-z0-9._/-]*|https://[^\s"''<>\\]+)$' and location !~ '\.\.'),
  alt        text not null check (length(alt) between 1 and 300),
  kind       text not null check (kind in ('hero', 'og', 'inline', 'avatar')),
  created_by uuid references public.aragon_admin_users (id),
  created_at timestamptz not null default now()
);

create table public.aragon_agents (
  slug            text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name            text not null check (length(name) between 1 and 80),
  role            text not null default '' check (length(role) <= 160),
  bio             text not null default '' check (length(bio) <= 2000),
  -- How the agent writes. Private: never granted to anonymous readers.
  persona         text not null default '' check (length(persona) <= 20000),
  avatar_media_id uuid references public.aragon_media (id),
  enabled         boolean not null default true,
  updated_by      uuid references public.aragon_admin_users (id),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Posts, revisions, decisions, audit
-- ---------------------------------------------------------------------------
-- status describes the working copy (current_revision_id). What the public sees
-- is live_revision_id, so correcting a live post does not take it offline: the
-- approved version stays up until the correction is approved and published too.
create table public.aragon_posts (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug) between 3 and 120),
  source              text not null check (source in ('engine', 'mdx', 'admin')),
  status              text not null default 'draft'
                      check (status in ('draft', 'in_review', 'approved', 'published', 'archived')),
  current_revision_id uuid,
  live_revision_id    uuid,
  evidence            jsonb not null default '[]'::jsonb check (jsonb_typeof(evidence) = 'array'),
  redaction_report    jsonb check (redaction_report is null or jsonb_typeof(redaction_report) = 'object'),
  first_published_at  timestamptz,
  published_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  constraint aragon_posts_published_is_live
    check (status <> 'published' or (live_revision_id is not null and live_revision_id = current_revision_id)),
  constraint aragon_posts_archived_is_not_live
    check (status <> 'archived' or live_revision_id is null),
  constraint aragon_posts_engine_has_redaction_report
    check (source <> 'engine' or coalesce((redaction_report ->> 'passed') = 'true', false))
);
create index aragon_posts_status_idx on public.aragon_posts (status, updated_at desc);
create index aragon_posts_live_idx on public.aragon_posts (live_revision_id) where live_revision_id is not null;

create table public.aragon_post_revisions (
  id              uuid primary key default gen_random_uuid(),
  post_id         uuid not null references public.aragon_posts (id),
  revision_no     integer not null,
  -- "<" followed by a letter, "/" or "!" is refused in short text so that it can
  -- never close or open a tag wherever a page prints it.
  title           text not null check (length(title) between 1 and 200 and title !~ '<[/!a-zA-Z]'),
  excerpt         text not null default '' check (length(excerpt) <= 600 and excerpt !~ '<[/!a-zA-Z]'),
  pillar          text not null check (pillar in ('build-log', 'pattern-library', 'cost-breakdown', 'tool-autopsy',
                                                  'reference-stack', 'operations', 'market-context')),
  tags            text[] not null default '{}'
                  check (cardinality(tags) <= 20 and array_to_string(tags, ' ', '<!') !~ '<[/!a-zA-Z]'),
  author_type     text not null check (author_type in ('agent', 'craig')),
  agent_slug      text references public.aragon_agents (slug),
  stream          text check (stream in ('technical_blog', 'agents_journey', 'debug_solutions', 'industry_analysis')),
  body            text not null check (length(body) between 1 and 200000),
  hero_image      text check (length(hero_image) <= 500 and hero_image ~ '^(/[A-Za-z0-9][A-Za-z0-9._/-]*|https://[^\s"''<>\\]+)$' and hero_image !~ '\.\.'),
  og_image        text check (length(og_image) <= 500 and og_image ~ '^(/[A-Za-z0-9][A-Za-z0-9._/-]*|https://[^\s"''<>\\]+)$' and og_image !~ '\.\.'),
  win             boolean not null default false,
  -- Date shown on the post. Empty means "the day it was first published".
  post_date       date,
  content_hash    text not null,
  -- Hash of the package this revision came from; makes a replayed import a no-op.
  import_hash     text check (import_hash ~ '^[0-9a-f]{64}$'),
  change_note     text check (length(change_note) <= 500),
  created_by      uuid references public.aragon_admin_users (id),
  created_by_name text not null,
  created_at      timestamptz not null default now(),
  unique (post_id, revision_no),
  unique (post_id, id),
  constraint aragon_post_revisions_agent_named check ((author_type = 'agent') = (agent_slug is not null))
);
create unique index aragon_post_revisions_import_idx
  on public.aragon_post_revisions (post_id, import_hash) where import_hash is not null;

alter table public.aragon_posts
  add constraint aragon_posts_current_fk foreign key (id, current_revision_id)
    references public.aragon_post_revisions (post_id, id),
  add constraint aragon_posts_live_fk foreign key (id, live_revision_id)
    references public.aragon_post_revisions (post_id, id);

create table public.aragon_post_decisions (
  id              bigint generated always as identity primary key,
  post_id         uuid not null references public.aragon_posts (id),
  revision_id     uuid not null references public.aragon_post_revisions (id),
  content_hash    text not null,
  decision        text not null check (decision in ('approved', 'sent_back')),
  note            text check (length(note) <= 2000),
  decided_by      uuid not null references public.aragon_admin_users (id),
  decided_by_name text not null,
  decided_at      timestamptz not null default now(),
  constraint aragon_post_decisions_note check (decision <> 'sent_back' or length(btrim(coalesce(note, ''))) > 0)
);
create index aragon_post_decisions_revision_idx on public.aragon_post_decisions (revision_id, id desc);
create index aragon_post_decisions_post_idx on public.aragon_post_decisions (post_id, id desc);

create table public.aragon_audit_log (
  id            bigint generated always as identity primary key,
  at            timestamptz not null default now(),
  actor_user_id uuid,
  actor_name    text not null,
  action        text not null,
  post_id       uuid,
  revision_id   uuid,
  content_hash  text,
  detail        jsonb not null default '{}'::jsonb
);
create index aragon_audit_log_at_idx on public.aragon_audit_log (at desc);
create index aragon_audit_log_post_idx on public.aragon_audit_log (post_id, at desc);

-- ---------------------------------------------------------------------------
-- Rules
-- ---------------------------------------------------------------------------
create function public.aragon_content_hash(r public.aragon_post_revisions) returns text
language sql stable set search_path = '' as $$
  select encode(sha256(convert_to(jsonb_build_object(
    'title', r.title, 'excerpt', r.excerpt, 'pillar', r.pillar, 'tags', to_jsonb(r.tags),
    'author_type', r.author_type, 'agent_slug', r.agent_slug, 'stream', r.stream, 'body', r.body,
    'hero_image', r.hero_image, 'og_image', r.og_image, 'win', r.win,
    'post_date', to_char(r.post_date, 'YYYY-MM-DD'))::text, 'UTF8')), 'hex')
$$;

create function public.aragon_refuse_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'aragon:append_only' using detail = tg_table_name || ' is append-only';
end $$;

create function public.aragon_revision_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- Always computed here, never accepted from the caller.
  new.content_hash := public.aragon_content_hash(new);
  return new;
end $$;

create function public.aragon_decision_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not exists (
    select 1 from public.aragon_post_revisions r
    where r.id = new.revision_id and r.post_id = new.post_id
      and r.content_hash = new.content_hash and public.aragon_content_hash(r) = new.content_hash
  ) then
    raise exception 'aragon:hash_mismatch';
  end if;
  if not exists (
    select 1 from public.aragon_admin_users u
    where u.id = new.decided_by and u.disabled_at is null and u.role = 'owner'
  ) then
    raise exception 'aragon:forbidden';
  end if;
  return new;
end $$;

-- True only when the latest decision on this exact revision is an approval of
-- its exact content.
create function public.aragon_is_approved(p_revision uuid) returns boolean
language sql stable set search_path = '' as $$
  select coalesce((
    select d.decision = 'approved' and d.content_hash = public.aragon_content_hash(r)
    from public.aragon_post_decisions d
    join public.aragon_post_revisions r on r.id = d.revision_id
    where d.revision_id = p_revision
    order by d.id desc limit 1), false)
$$;

create function public.aragon_post_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'draft' or new.live_revision_id is not null
       or new.published_at is not null or new.first_published_at is not null then
      raise exception 'aragon:must_start_as_draft';
    end if;
    return new;
  end if;

  if new.id <> old.id or new.slug <> old.slug or new.source <> old.source then
    raise exception 'aragon:identity_is_fixed';
  end if;

  if new.status <> old.status and (old.status || '>' || new.status) not in (
    'draft>in_review', 'draft>archived',
    'in_review>approved', 'in_review>draft', 'in_review>archived',
    'approved>published', 'approved>in_review', 'approved>draft', 'approved>archived',
    'published>in_review', 'published>archived',
    'archived>draft'
  ) then
    raise exception 'aragon:transition_not_allowed' using detail = old.status || ' to ' || new.status;
  end if;

  if new.status <> 'draft' and new.current_revision_id is null then
    raise exception 'aragon:no_content';
  end if;

  -- New content is never already approved.
  if new.current_revision_id is distinct from old.current_revision_id
     and new.status not in ('draft', 'in_review') then
    raise exception 'aragon:edit_needs_review';
  end if;

  if new.status in ('approved', 'published') and not public.aragon_is_approved(new.current_revision_id) then
    raise exception 'aragon:not_approved';
  end if;

  if new.live_revision_id is distinct from old.live_revision_id then
    if new.live_revision_id is null then
      if new.status <> 'archived' then raise exception 'aragon:live_needs_unpublish'; end if;
    elsif new.status <> 'published' or new.live_revision_id <> new.current_revision_id then
      raise exception 'aragon:not_approved';
    end if;
  end if;

  new.updated_at := now();
  return new;
end $$;

create trigger aragon_posts_guard before insert or update on public.aragon_posts
  for each row execute function public.aragon_post_guard();
create trigger aragon_posts_keep before delete on public.aragon_posts
  for each row execute function public.aragon_refuse_change();
create trigger aragon_posts_no_truncate before truncate on public.aragon_posts
  for each statement execute function public.aragon_refuse_change();

create trigger aragon_post_revisions_guard before insert on public.aragon_post_revisions
  for each row execute function public.aragon_revision_guard();
create trigger aragon_post_revisions_keep before update or delete on public.aragon_post_revisions
  for each row execute function public.aragon_refuse_change();
create trigger aragon_post_revisions_no_truncate before truncate on public.aragon_post_revisions
  for each statement execute function public.aragon_refuse_change();

create trigger aragon_post_decisions_guard before insert on public.aragon_post_decisions
  for each row execute function public.aragon_decision_guard();
create trigger aragon_post_decisions_keep before update or delete on public.aragon_post_decisions
  for each row execute function public.aragon_refuse_change();
create trigger aragon_post_decisions_no_truncate before truncate on public.aragon_post_decisions
  for each statement execute function public.aragon_refuse_change();

create trigger aragon_audit_log_keep before update or delete on public.aragon_audit_log
  for each row execute function public.aragon_refuse_change();
create trigger aragon_audit_log_no_truncate before truncate on public.aragon_audit_log
  for each statement execute function public.aragon_refuse_change();

-- ---------------------------------------------------------------------------
-- What the public site reads
-- ---------------------------------------------------------------------------
create view public.aragon_published_posts with (security_invoker = true) as
  select p.slug, r.title, r.excerpt, r.pillar, r.tags, r.author_type, r.agent_slug, r.stream, r.body,
         r.hero_image, r.og_image, r.win,
         coalesce(r.post_date, (p.first_published_at at time zone 'UTC')::date) as post_date,
         p.published_at
  from public.aragon_posts p
  join public.aragon_post_revisions r on r.id = p.live_revision_id;

-- ---------------------------------------------------------------------------
-- Access
-- ---------------------------------------------------------------------------
alter table public.aragon_admin_users      enable row level security;
alter table public.aragon_admin_sessions   enable row level security;
alter table public.aragon_sign_in_attempts enable row level security;
alter table public.aragon_media            enable row level security;
alter table public.aragon_agents           enable row level security;
alter table public.aragon_posts            enable row level security;
alter table public.aragon_post_revisions   enable row level security;
alter table public.aragon_post_decisions   enable row level security;
alter table public.aragon_audit_log        enable row level security;

revoke all on
  public.aragon_admin_users, public.aragon_admin_sessions, public.aragon_sign_in_attempts,
  public.aragon_media, public.aragon_agents, public.aragon_posts, public.aragon_post_revisions,
  public.aragon_post_decisions, public.aragon_audit_log, public.aragon_published_posts
from public, anon, authenticated, service_role;

revoke all on sequence
  public.aragon_sign_in_attempts_id_seq, public.aragon_post_decisions_id_seq, public.aragon_audit_log_id_seq
from public, anon, authenticated, service_role;

revoke all on function
  public.aragon_content_hash(public.aragon_post_revisions), public.aragon_is_approved(uuid),
  public.aragon_refuse_change(), public.aragon_revision_guard(), public.aragon_decision_guard(),
  public.aragon_post_guard()
from public, anon, authenticated, service_role;

-- Anonymous readers: live content only, and only the columns a page shows.
create policy aragon_posts_public_read on public.aragon_posts
  for select to anon, authenticated using (live_revision_id is not null);
create policy aragon_post_revisions_public_read on public.aragon_post_revisions
  for select to anon, authenticated using (
    exists (select 1 from public.aragon_posts p where p.live_revision_id = aragon_post_revisions.id));

grant select (id, slug, live_revision_id, first_published_at, published_at)
  on public.aragon_posts to anon, authenticated;
grant select (id, title, excerpt, pillar, tags, author_type, agent_slug, stream, body, hero_image, og_image, win, post_date)
  on public.aragon_post_revisions to anon, authenticated;
grant select on public.aragon_published_posts to anon, authenticated, service_role;

-- The site's server reads for the review desk. It has no direct write, and no
-- access at all to users, sessions or sign-in attempts.
grant select on
  public.aragon_posts, public.aragon_post_revisions, public.aragon_post_decisions,
  public.aragon_agents, public.aragon_media, public.aragon_audit_log
to service_role;

commit;
