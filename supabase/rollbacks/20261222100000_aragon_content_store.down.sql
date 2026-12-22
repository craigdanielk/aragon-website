-- Undoes 20261222100000_aragon_content_store.sql. Run the functions rollback first.
-- THIS DELETES every post, revision, approval and audit entry in the store.
-- Export first: pg_dump --data-only --table='public.aragon_*'
begin;
drop view if exists public.aragon_published_posts;
alter table if exists public.aragon_posts
  drop constraint if exists aragon_posts_current_fk, drop constraint if exists aragon_posts_live_fk;
drop table if exists public.aragon_audit_log, public.aragon_post_decisions;
drop function if exists public.aragon_is_approved(uuid);
drop policy if exists aragon_post_revisions_public_read on public.aragon_post_revisions;
drop table if exists public.aragon_post_revisions cascade;
drop table if exists public.aragon_posts, public.aragon_agents, public.aragon_media,
  public.aragon_sign_in_attempts, public.aragon_admin_sessions, public.aragon_admin_users;
drop function if exists public.aragon_post_guard(), public.aragon_decision_guard(),
  public.aragon_revision_guard(), public.aragon_refuse_change();
notify pgrst, 'reload schema';
commit;
