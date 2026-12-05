-- HelixUs Milestone 2 Security Hardening (additive migration)
-- Preserves existing user data while adding:
-- 1. Server-side under-18 nutrition & weight-loss safeguards
-- 2. Single-active goal & single-current nutrition_target enforcement (archiving history)
-- 3. Server-side invite-code brute-force rate limiting

-- ---------------------------------------------------------------------------
-- 1. Server-side under-18 safeguards on goals & nutrition_targets
-- ---------------------------------------------------------------------------
create or replace function public.is_user_under_18(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.profiles p
     where p.id = p_user_id
       and age(current_date, p.date_of_birth) < interval '18 years'
  );
$$;

revoke all on function public.is_user_under_18(uuid) from public;
grant execute on function public.is_user_under_18(uuid) to authenticated;

create or replace function public.enforce_under_18_goal_safeguards()
returns trigger
language plpgsql
as $$
begin
  if public.is_user_under_18(new.user_id) then
    if new.goal_type = 'lose_weight' then
      raise exception 'Weight-loss goals are disabled for users under 18';
    end if;
    if new.target_weight_kg is not null and new.target_weight_kg < new.starting_weight_kg then
      raise exception 'Weight-loss target weights are disabled for users under 18';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_under_18_goal_safeguards on public.goals;
create trigger trg_enforce_under_18_goal_safeguards
  before insert or update on public.goals
  for each row execute function public.enforce_under_18_goal_safeguards();

create or replace function public.enforce_under_18_nutrition_target_safeguards()
returns trigger
language plpgsql
as $$
begin
  if public.is_user_under_18(new.user_id) then
    if new.daily_calorie_target is not null
       or new.bmr_kcal is not null
       or new.tdee_kcal is not null then
      raise exception 'Calorie targets are disabled for users under 18; neutral tracking only';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_under_18_nutrition_target_safeguards on public.nutrition_targets;
create trigger trg_enforce_under_18_nutrition_target_safeguards
  before insert or update on public.nutrition_targets
  for each row execute function public.enforce_under_18_nutrition_target_safeguards();

-- ---------------------------------------------------------------------------
-- 2. Single active goal & single current nutrition target (preserve history)
-- ---------------------------------------------------------------------------
-- Archive any older active goals if duplicates already exist before indexing
with ranked_active_goals as (
  select id,
         row_number() over (partition by user_id order by created_at desc, id desc) as rn
    from public.goals
   where status = 'active'
)
update public.goals g
   set status = 'archived'
  from ranked_active_goals r
 where g.id = r.id
   and r.rn > 1;

create or replace function public.archive_previous_active_goals()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'active' then
    update public.goals
       set status = 'archived'
     where user_id = new.user_id
       and status = 'active'
       and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_archive_previous_active_goals on public.goals;
create trigger trg_archive_previous_active_goals
  before insert on public.goals
  for each row execute function public.archive_previous_active_goals();

create unique index if not exists idx_goals_one_active_per_user
  on public.goals(user_id)
  where status = 'active';

-- Add is_current to nutrition_targets so historical targets remain intact
alter table public.nutrition_targets
  add column if not exists is_current boolean not null default true;

with ranked_current_targets as (
  select id,
         row_number() over (partition by user_id order by effective_from desc, created_at desc, id desc) as rn
    from public.nutrition_targets
   where is_current = true
)
update public.nutrition_targets nt
   set is_current = false
  from ranked_current_targets r
 where nt.id = r.id
   and r.rn > 1;

create or replace function public.supersede_previous_nutrition_targets()
returns trigger
language plpgsql
as $$
begin
  if new.is_current = true then
    update public.nutrition_targets
       set is_current = false
     where user_id = new.user_id
       and is_current = true
       and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_supersede_previous_nutrition_targets on public.nutrition_targets;
create trigger trg_supersede_previous_nutrition_targets
  before insert on public.nutrition_targets
  for each row execute function public.supersede_previous_nutrition_targets();

create unique index if not exists idx_nutrition_targets_one_current_per_user
  on public.nutrition_targets(user_id)
  where is_current = true;

-- ---------------------------------------------------------------------------
-- 3. Server-side invite-code rate limiting (max 5 failed attempts / 15 min)
-- ---------------------------------------------------------------------------
create table if not exists public.invite_attempt_limits (
  user_id uuid primary key references auth.users(id) on delete cascade,
  failed_attempts integer not null default 0,
  window_started_at timestamptz not null default timezone('utc', now()),
  locked_until timestamptz
);

-- Enable RLS with no direct client policies; managed only via SECURITY DEFINER RPC
alter table public.invite_attempt_limits enable row level security;

create or replace function public.join_shared_space_by_code(p_invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_now timestamptz := timezone('utc', now());
  v_space_id uuid;
  v_attempts integer := 0;
  v_window_start timestamptz := v_now;
  v_locked_until timestamptz := null;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  insert into public.invite_attempt_limits (user_id, failed_attempts, window_started_at, locked_until)
  values (v_uid, 0, v_now, null)
  on conflict (user_id) do nothing;

  select failed_attempts, window_started_at, locked_until
    into v_attempts, v_window_start, v_locked_until
    from public.invite_attempt_limits
   where user_id = v_uid
   for update;

  if v_locked_until is not null and v_locked_until > v_now then
    raise exception 'Too many failed invite attempts. Try again later.';
  end if;

  if v_window_start < v_now - interval '15 minutes' then
    v_attempts := 0;
    v_window_start := v_now;
    v_locked_until := null;
  end if;

  select id
    into v_space_id
    from public.shared_spaces
   where upper(invite_code) = upper(trim(coalesce(p_invite_code, '')))
   limit 1;

  if v_space_id is null then
    v_attempts := v_attempts + 1;
    if v_attempts >= 5 then
      v_locked_until := v_now + interval '15 minutes';
    end if;

    update public.invite_attempt_limits
       set failed_attempts = v_attempts,
           window_started_at = v_window_start,
           locked_until = v_locked_until
     where user_id = v_uid;

    raise exception 'Invalid invite code';
  end if;

  if exists (
    select 1
      from public.shared_space_members
     where user_id = v_uid
       and status = 'active'
       and shared_space_id <> v_space_id
  ) then
    raise exception 'Leave your current shared space before joining another';
  end if;

  insert into public.shared_space_members (shared_space_id, user_id, role, status)
  values (v_space_id, v_uid, 'member', 'active')
  on conflict (shared_space_id, user_id)
  do update set status = 'active';

  update public.invite_attempt_limits
     set failed_attempts = 0,
         window_started_at = v_now,
         locked_until = null
   where user_id = v_uid;

  return v_space_id;
end;
$$;

revoke all on function public.join_shared_space_by_code(text) from public;
grant execute on function public.join_shared_space_by_code(text) to authenticated;
