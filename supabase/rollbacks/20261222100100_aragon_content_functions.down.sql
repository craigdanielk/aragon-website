-- Undoes 20261222100100_aragon_content_functions.sql. Content is kept; with the
-- functions gone the review desk and imports stop, live posts stay readable.
begin;
drop function if exists
  public.aragon_retired_slugs(), public.aragon_import_mdx(text, jsonb), public.aragon_import_story(jsonb, text),
  public.aragon_add_media(text, text, text, text),
  public.aragon_save_agent(text, text, text, text, text, text, boolean),
  public.aragon_move_post(text, uuid, text, uuid, text, text),
  public.aragon_save_revision(text, uuid, uuid, jsonb, text), public.aragon_create_post(text, text, jsonb),
  public.aragon_add_revision(uuid, jsonb, public.aragon_admin_users, text, text, text),
  public.aragon_set_admin_user(text, text, text, text), public.aragon_sign_out(text),
  public.aragon_sign_in(text, text, text, text), public.aragon_whoami(text), public.aragon_session_user(text, text),
  public.aragon_audit(public.aragon_admin_users, text, text, uuid, uuid, jsonb);
notify pgrst, 'reload schema';
commit;
