-- Follow-up to 20261231000000_filament_guide_leads.sql. Not applied
-- automatically: review, then apply with `supabase db push` or the SQL editor.
--
-- Supabase grants anon and authenticated default privileges on new sequences in
-- the public schema, so the identity sequence behind
-- filament_guide_rate_limit_events.id is locked the same way as its table.
-- Only the service role (through filament_guide_consume_rate_limit) uses it.

do $$
declare
  seq text := pg_get_serial_sequence('public.filament_guide_rate_limit_events', 'id');
begin
  if seq is null then
    raise exception 'identity sequence for public.filament_guide_rate_limit_events.id not found';
  end if;
  execute format('revoke all on sequence %s from anon, authenticated', seq);
end
$$;
