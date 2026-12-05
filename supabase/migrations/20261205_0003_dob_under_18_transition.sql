-- HelixUs Milestone 2 Final DOB Safety Fix (additive migration)
-- Transaction-safe database-boundary enforcement when a profile's date_of_birth
-- changes and results in age < 18. Preserves historical records and neutral tracking.

create or replace function public.handle_profile_dob_under_18_transition()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  -- Only act when date_of_birth actually changed and resulting age is under 18.
  -- Becoming 18+ later never auto-generates calorie targets; user must run setup.
  if (new.date_of_birth is distinct from old.date_of_birth)
     and age(current_date, new.date_of_birth) < interval '18 years' then

    -- 1. Archive active weight-loss goals (preserve history, remove active status).
    --    Neutral goals (e.g. general_wellness, improve_nutrition) remain intact.
    update public.goals
       set status = 'archived'
     where user_id = new.id
       and status = 'active'
       and (
         goal_type = 'lose_weight'
         or (target_weight_kg is not null and target_weight_kg < starting_weight_kg)
       );

    -- 2. Supersede any current nutrition target that holds calorie/BMR/TDEE values.
    update public.nutrition_targets
       set is_current = false
     where user_id = new.id
       and is_current = true
       and (
         daily_calorie_target is not null
         or bmr_kcal is not null
         or tdee_kcal is not null
       );

    -- 3. Ensure an explicit neutral-tracking current row exists if none is current,
    --    so neutral food and activity tracking remains available without calorie targets.
    if not exists (
      select 1
        from public.nutrition_targets
       where user_id = new.id
         and is_current = true
    ) then
      insert into public.nutrition_targets (
        user_id,
        bmr_kcal,
        tdee_kcal,
        daily_calorie_target,
        protein_g,
        carbs_g,
        fat_g,
        calculation_method,
        calculation_inputs,
        is_current
      )
      values (
        new.id,
        null,
        null,
        null,
        null,
        null,
        null,
        'under_18_neutral_tracking_v1',
        jsonb_build_object('reason', 'dob_under_18_transition'),
        true
      );
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.handle_profile_dob_under_18_transition() from public;

drop trigger if exists trg_profile_dob_under_18_transition on public.profiles;
create trigger trg_profile_dob_under_18_transition
  after update of date_of_birth on public.profiles
  for each row execute function public.handle_profile_dob_under_18_transition();
