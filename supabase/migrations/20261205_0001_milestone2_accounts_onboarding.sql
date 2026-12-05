-- HelixUs Milestone 2: Accounts, Two-User Shared Space, Onboarding & Calorie Targets
-- Enables Row Level Security (RLS) on all tables.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Helper: updated_at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  date_of_birth date not null,
  sex_for_bmr text check (sex_for_bmr in ('male', 'female', 'prefer_manual')),
  height_cm numeric(5, 2) not null check (height_cm between 100 and 250),
  current_weight_kg numeric(5, 2) not null check (current_weight_kg between 30 and 300),
  activity_level text not null check (activity_level in ('sedentary', 'light', 'moderate', 'active', 'very_active')),
  timezone text not null default 'UTC',
  preferred_weight_unit text not null default 'kg' check (preferred_weight_unit in ('kg', 'lb')),
  preferred_height_unit text not null default 'cm' check (preferred_height_unit in ('cm', 'ft_in')),
  preferred_food_unit text not null default 'g' check (preferred_food_unit in ('g', 'servings')),
  preferred_energy_unit text not null default 'kcal' check (preferred_energy_unit in ('kcal', 'kJ')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. shared_spaces & shared_space_members (max 2 active members)
-- ---------------------------------------------------------------------------
create table if not exists public.shared_spaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  invite_code text not null unique,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists trg_shared_spaces_updated_at on public.shared_spaces;
create trigger trg_shared_spaces_updated_at
  before update on public.shared_spaces
  for each row execute function public.set_updated_at();

create table if not exists public.shared_space_members (
  id uuid primary key default gen_random_uuid(),
  shared_space_id uuid not null references public.shared_spaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'member')),
  status text not null default 'active' check (status in ('active', 'left')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (shared_space_id, user_id)
);

create index if not exists idx_shared_space_members_user_id
  on public.shared_space_members(user_id);

drop trigger if exists trg_shared_space_members_updated_at on public.shared_space_members;
create trigger trg_shared_space_members_updated_at
  before update on public.shared_space_members
  for each row execute function public.set_updated_at();

-- Enforce maximum of 2 active members per shared space
create or replace function public.enforce_max_two_members()
returns trigger
language plpgsql
as $$
declare
  active_count integer;
begin
  if new.status = 'active' then
    select count(*)
      into active_count
      from public.shared_space_members
     where shared_space_id = new.shared_space_id
       and status = 'active'
       and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

    if active_count >= 2 then
      raise exception 'Shared space already has the maximum of 2 active members';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_enforce_max_two_members on public.shared_space_members;
create trigger trg_enforce_max_two_members
  before insert or update on public.shared_space_members
  for each row execute function public.enforce_max_two_members();

-- ---------------------------------------------------------------------------
-- 3. goals & nutrition_targets
-- ---------------------------------------------------------------------------
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_type text not null check (goal_type in ('lose_weight', 'gain_weight', 'maintain_weight', 'improve_nutrition', 'build_muscle', 'general_wellness')),
  starting_weight_kg numeric(5, 2) not null,
  target_weight_kg numeric(5, 2),
  target_date date,
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_goals_user_id on public.goals(user_id);

drop trigger if exists trg_goals_updated_at on public.goals;
create trigger trg_goals_updated_at
  before update on public.goals
  for each row execute function public.set_updated_at();

create table if not exists public.nutrition_targets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bmr_kcal integer,
  tdee_kcal integer,
  daily_calorie_target integer check (daily_calorie_target is null or daily_calorie_target >= 1200),
  protein_g numeric(6, 2),
  carbs_g numeric(6, 2),
  fat_g numeric(6, 2),
  calculation_method text not null,
  calculation_inputs jsonb not null default '{}'::jsonb,
  effective_from timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_nutrition_targets_user_id on public.nutrition_targets(user_id);

drop trigger if exists trg_nutrition_targets_updated_at on public.nutrition_targets;
create trigger trg_nutrition_targets_updated_at
  before update on public.nutrition_targets
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Shared-space membership helper & Row Level Security (RLS)
-- ---------------------------------------------------------------------------
create or replace function public.shares_active_space_with(target_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.shared_space_members me
      join public.shared_space_members other
        on me.shared_space_id = other.shared_space_id
     where me.user_id = auth.uid()
       and me.status = 'active'
       and other.user_id = target_user_id
       and other.status = 'active'
  );
$$;

alter table public.profiles enable row level security;
alter table public.shared_spaces enable row level security;
alter table public.shared_space_members enable row level security;
alter table public.goals enable row level security;
alter table public.nutrition_targets enable row level security;

-- profiles: owner full access; co-member read-only
create policy "profiles_select_self_or_partner"
  on public.profiles for select
  using (id = auth.uid() or public.shares_active_space_with(id));

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (id = auth.uid());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles_delete_own"
  on public.profiles for delete
  using (id = auth.uid());

-- shared_spaces: creator or active members can view; authenticated users can lookup by invite code via RPC or creator insert
create policy "shared_spaces_select_member"
  on public.shared_spaces for select
  using (
    created_by = auth.uid()
    or exists (
      select 1 from public.shared_space_members m
       where m.shared_space_id = shared_spaces.id
         and m.user_id = auth.uid()
         and m.status = 'active'
    )
  );

create policy "shared_spaces_insert_creator"
  on public.shared_spaces for insert
  with check (created_by = auth.uid());

create policy "shared_spaces_update_creator"
  on public.shared_spaces for update
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

-- shared_space_members: members see their own space roster;
-- direct inserts are restricted to the space creator (owner);
-- joining as second member must go through join_shared_space_by_code.
create policy "shared_space_members_select_same_space"
  on public.shared_space_members for select
  using (
    user_id = auth.uid()
    or public.shares_active_space_with(user_id)
  );

create policy "shared_space_members_insert_creator_only"
  on public.shared_space_members for insert
  with check (
    user_id = auth.uid()
    and role = 'owner'
    and exists (
      select 1 from public.shared_spaces s
       where s.id = shared_space_id
         and s.created_by = auth.uid()
    )
  );

create policy "shared_space_members_update_leave_only"
  on public.shared_space_members for update
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and status = 'left'
  );

-- goals: owner writes, co-member reads
create policy "goals_select_self_or_partner"
  on public.goals for select
  using (user_id = auth.uid() or public.shares_active_space_with(user_id));

create policy "goals_insert_own"
  on public.goals for insert
  with check (user_id = auth.uid());

create policy "goals_update_own"
  on public.goals for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "goals_delete_own"
  on public.goals for delete
  using (user_id = auth.uid());

-- nutrition_targets: owner writes, co-member reads
create policy "nutrition_targets_select_self_or_partner"
  on public.nutrition_targets for select
  using (user_id = auth.uid() or public.shares_active_space_with(user_id));

create policy "nutrition_targets_insert_own"
  on public.nutrition_targets for insert
  with check (user_id = auth.uid());

create policy "nutrition_targets_update_own"
  on public.nutrition_targets for update
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "nutrition_targets_delete_own"
  on public.nutrition_targets for delete
  using (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 5. RPC: join_shared_space_by_code (allows invite lookup without exposing all spaces)
-- ---------------------------------------------------------------------------
create or replace function public.join_shared_space_by_code(p_invite_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_space_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required';
  end if;

  select id
    into v_space_id
    from public.shared_spaces
   where upper(invite_code) = upper(trim(p_invite_code))
   limit 1;

  if v_space_id is null then
    raise exception 'Invalid invite code';
  end if;

  if exists (
    select 1
      from public.shared_space_members
     where user_id = auth.uid()
       and status = 'active'
       and shared_space_id <> v_space_id
  ) then
    raise exception 'Leave your current shared space before joining another';
  end if;

  insert into public.shared_space_members (shared_space_id, user_id, role, status)
  values (v_space_id, auth.uid(), 'member', 'active')
  on conflict (shared_space_id, user_id)
  do update set status = 'active';

  return v_space_id;
end;
$$;

revoke all on function public.shares_active_space_with(uuid) from public;
grant execute on function public.shares_active_space_with(uuid) to authenticated;

revoke all on function public.join_shared_space_by_code(text) from public;
grant execute on function public.join_shared_space_by_code(text) to authenticated;
