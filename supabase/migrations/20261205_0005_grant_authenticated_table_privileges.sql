-- HelixUs Fix: Grant least-privilege table permissions to `authenticated` role
-- Root cause: PostgreSQL table-level privileges (42501: permission denied for table profiles)
-- were missing for `authenticated`. RLS policies on every table still enforce row-level
-- ownership and shared-space boundaries.
-- Additive migration 0005 — do not weaken RLS or grant access to anon/PUBLIC.

grant usage on schema public to authenticated;

-- Ensure PUBLIC and anon have no direct table privileges
revoke all on table
  public.profiles,
  public.shared_spaces,
  public.shared_space_members,
  public.goals,
  public.nutrition_targets,
  public.invite_attempt_limits
from public, anon;

-- Grant only the table privileges required by existing RLS policies to `authenticated`
grant select, insert, update, delete on table
  public.profiles,
  public.goals,
  public.nutrition_targets
to authenticated;

grant select, insert, update on table
  public.shared_spaces,
  public.shared_space_members
to authenticated;

-- invite_attempt_limits remains inaccessible directly to `authenticated`
-- (accessed solely via SECURITY DEFINER function join_shared_space_by_code).
revoke all on table public.invite_attempt_limits from authenticated;
