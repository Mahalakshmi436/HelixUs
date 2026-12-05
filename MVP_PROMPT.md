# Antigravity Master Prompt --- HelixUs MVP

You are a senior React Native engineer and product-minded mobile
architect. Build the first working MVP of **HelixUs**, a private
nutrition and food-tracking app for exactly two invited users.

The repository may be empty. First inspect the current workspace. If an
app already exists, understand it and extend it without destroying
working code. If it is empty, initialise the project.

## 1. Source of truth

Read `PRD.md` in the project root before implementation. Treat it as the
product source of truth.

If a requirement in this prompt conflicts with `PRD.md`, follow the PRD
and explain the conflict in your implementation notes. Do not silently
invent product requirements.

## 2. Product summary

HelixUs provides: - Two authenticated users in one private shared
space. - Separate profiles, goals, food diaries, weight logs and
nutrition targets. - Mutual read access to agreed records; only the
owner can edit/delete their personal records. - Onboarding with unit
preferences, height, weight, age/date of birth, BMR equation input and
activity level. - Estimated BMR, TDEE/maintenance calories and optional
weight goal planning. - Food search, custom foods and food logging by
grams/available servings. - Daily calories, macros and available
micronutrients. - Photo attachment to food logs (photo storage only; no
AI recognition in MVP). - Twelve separate monthly activity grids. - One
saved food entry makes that local date green. - Current streak, longest
streak and active-day statistics. - Weight logging and a basic progress
chart. - Dark and light themes. - Android-first delivery while
preserving iOS compatibility.

## 3. MVP boundaries

Build the working MVP only.

Do not implement live AI image recognition, barcode scanning, water
tracking, exercise integrations, automatic meal plans, push
notifications or advanced exports in this milestone.

Do not create fake AI functionality. It is acceptable to create a
documented provider interface placeholder for future Gemini, OpenRouter
and Fireworks integrations, but do not show an AI feature as working.

Food photo support in this MVP means the user can select/take a photo,
attach it to a food log and store it privately.

## 4. Required technology

Use: - React Native + Expo - TypeScript - Expo Router - Supabase Auth,
PostgreSQL, Storage and Row Level Security - Zustand for client UI state
where needed - TanStack Query for server state - React Hook Form + Zod
for forms - Expo SQLite for local/offline persistence only where
implemented safely - A maintained React Native chart library compatible
with the chosen Expo SDK - React Native StyleSheet or NativeWind (choose
one and use it consistently)

Before installing dependencies, inspect the current Node/npm environment
and choose mutually compatible stable package versions. Use Expo's
recommended install commands for native dependencies. Do not install
random latest versions if they conflict with the Expo SDK.

## 5. First actions

1.  Inspect the workspace and existing files.
2.  Read `PRD.md`.
3.  Write a concise implementation plan and milestone checklist.
4.  Initialise Expo with TypeScript if needed.
5.  Configure Expo Router.
6.  Create `.env.example` with required public Supabase configuration
    placeholders.
7.  Ensure secrets are not committed.
8.  Add a README with exact setup, run, Supabase and test instructions.
9.  Build the application incrementally, keeping it runnable after each
    milestone.

Do not stop after generating a plan. Proceed with implementation.

## 6. Visual design

The design direction comes from the two UI references supplied by the
product owner.

Brand palette: - Main dark background: `#101010` - Dark card:
`#242424` - Primary yellow: `#FFD600` - Red/orange accent: `#FF5722` -
Activity green: `#22C55E` - Light background: `#F5F5F5` - Light card:
`#FFFFFF`

Usage: - Yellow for primary buttons, selected states and progress
highlights. - Red/orange for food actions and calorie emphasis. - Green
for active calendar days and successful completion. - Black/dark grey
for the premium dark theme. - Also implement a clean light theme using
the same semantic colour roles.

UI requirements: - Polished mobile-first layouts. - Rounded cards and
clear visual hierarchy. - Comfortable spacing and readable typography. -
Accessible contrast and touch targets. - Loading, empty, error and
success states. - Avoid clutter, excessive gradients and tiny labels. -
Theme preference: system, dark or light. - Five bottom tabs: Home, Food,
Progress, Activity, Profile.

Create reusable design tokens and components. Do not hardcode colours
throughout screens.

## 7. Screens to implement

### A. Welcome and authentication

-   Welcome screen with app name, short value proposition and primary
    CTA.
-   Sign up and login using Supabase Auth.
-   Sign out.
-   Clear validation and auth errors.

### B. Shared-space onboarding

-   Owner can create the private shared space.
-   Owner can invite the second user using a secure invitation
    mechanism.
-   Second user can join.
-   For development, a clearly documented invite-code flow is acceptable
    if secure email invitation is not configured.
-   Enforce a maximum of two active members.
-   Show the member names and sharing explanation.

### C. Personal onboarding

Collect: - Display name - Date of birth - Explicitly selected BMR
equation input (explain why it is requested; do not silently assume) -
Height with cm or ft/in units - Weight with kg or lb units - Activity
level with clear descriptions - Goal: lose, gain, maintain or improve
nutrition - Target weight and target date/timeline where relevant -
Preferred units

Store canonical values in kg and cm. Validate input and make profile
editable later.

### D. Calorie setup

Implement pure, tested calculation functions: - Mifflin-St Jeor BMR
equations as documented in PRD. - TDEE = BMR × selected activity
factor. - Maintenance target. - Optional loss/gain estimate based on
goal and timeline. - Guardrails and warnings for aggressive targets. -
Never present estimates as exact measurements. - Do not allow an unsafe
target just because the user entered an aggressive timeline.

Show the inputs, estimate and assumptions in a clear result screen.

### E. Home dashboard

Show: - Selected user's daily calorie target. - Calories consumed and
remaining. - Protein, carbs and fat consumed vs targets. - Today's meals
and food entries. - Date navigation. - Prominent Add Food action. - A
way to view the other member's dashboard/diary without mixing totals.

### F. Food search and custom food

-   Build a food search service abstraction.
-   Integrate one real food data source only after verifying current API
    docs, credentials, terms and rate limits.
-   If external credentials are not available, make custom food entry
    fully functional and show a clear setup state for external search.
    Do not fabricate search results.
-   Search results should show name, source and available
    serving/nutrient details.
-   Support custom food creation with nutrients per 100g.
-   Support recent/favourite foods if time permits.

### G. Food logging

-   Meal types: breakfast, lunch, evening snack, dinner and custom.
-   Add a food to a selected date and meal.
-   Support grams and serving sizes only when a valid serving-to-gram
    conversion exists.
-   Allow edit and delete.
-   Show daily diary grouped by meal.
-   Allow photo attachment from camera/gallery and private Supabase
    Storage upload.
-   Save a snapshot of food name, quantity and nutrition values with
    every food log.
-   Recalculate daily totals after add/edit/delete.
-   Distinguish missing nutrient data from zero.

### H. Nutrition

Implement nutrient scaling:
`consumed = quantityGrams / 100 * nutrientPer100g`

Test it with known examples. Do not assume all pieces/bowls have a
standard weight. Do not invent missing micronutrient values.

Show: - Calories - Protein - Carbohydrates - Fat - Fibre, sugar, sodium
and available micronutrients

### I. Activity calendar --- signature feature

Build a dedicated Activity tab showing all 12 monthly grids for the
selected year.

Rules: - Real month lengths and correct weekday alignment. - Grey = no
saved food entry for that user's local date. - Green = one or more saved
food entries for that user's local date. - One entry is enough; no
calorie/meal threshold. - Multiple entries still count as one active
day. - Tap a date to open that date's diary. - Show current streak and
longest streak. - Calculate each user's streak independently. - Support
leap years and year boundaries. - Use the user's timezone
consistently. - Do not store a manually incremented streak as the source
of truth; derive it from active local dates.

### J. Progress

-   Add dated weight entry.
-   Display current, starting and target weight.
-   Show a basic weight history chart.
-   Keep users' weight records separate.

### K. Profile and settings

-   Edit profile and goals.
-   Theme: system/dark/light.
-   Unit preferences.
-   Timezone.
-   Shared-space members.
-   Sign out.

## 8. Database and security

Create Supabase SQL migrations under `supabase/migrations/`.

Use the PRD data model as the baseline: - profiles - shared_spaces -
shared_space_members - goals - nutrition_targets - foods - food_logs -
food_photos - weight_logs

Add constraints, indexes, foreign keys and timestamps.

Security is mandatory: - Enable RLS on every user-owned table. -
Authenticated members can read only records allowed by shared-space
membership. - A user can insert/update/delete only their own personal
records. - The other member has read-only access to those records. - A
user outside the shared space must not access either member's records. -
Never put Supabase service-role keys or AI API keys in the mobile app. -
Use private photo storage with authenticated access or short-lived
signed URLs. - Do not use frontend-only checks as the security boundary.

If an invitation flow requires privileged logic, implement it in a
Supabase Edge Function or a documented secure backend mechanism. Never
expose the service-role key to the client.

## 9. Local data and sync

Do not claim offline support unless it works.

For the MVP: - At minimum, provide robust loading/error/retry
handling. - If implementing offline food logging, use Expo SQLite and a
durable pending-sync queue. - Use stable IDs/idempotency to avoid
duplicate entries on retry. - Show pending/sync-failed states. - Resolve
conflicts predictably. - Never silently discard a user's food log.

## 10. Code organisation

Use a maintainable feature-based structure, for example:

``` text
app/
  (auth)/
  onboarding/
  (tabs)/
  food/
src/
  components/
  features/
    authentication/
    shared-space/
    onboarding/
    food-tracking/
    nutrition/
    calorie-calculator/
    weight-tracking/
    activity-calendar/
  services/
    supabase.ts
    food-api.ts
  stores/
  hooks/
  utils/
    unit-converter.ts
    calorie-calculator.ts
    nutrition-calculator.ts
    streak-calculator.ts
  constants/
  types/
supabase/
  migrations/
  functions/
```

Keep business logic out of screen components. Use typed service
functions and reusable components. Avoid one enormous component or a
monolithic `App.tsx`.

## 11. Tests required

Write tests for: - kg/lb conversion. - cm/ft-in conversion. - Mifflin-St
Jeor calculations. - TDEE calculation. - Calorie goal validation. -
Nutrient scaling from per-100g values. - Missing nutrient handling. -
Food log totals after add/edit/delete. - Month grid generation. -
February leap year. - One-entry activity rule. - Multiple entries on the
same date count as one active day. - Current streak and longest streak
with gaps. - Streak across month/year boundaries. - User A cannot edit
User B's personal logs (test RLS using separate authenticated identities
where practical).

## 12. Delivery milestones

Implement in this order and keep the app runnable:

**Milestone 1 --- Foundation** - Expo project - Theme tokens and
reusable UI - Router and bottom navigation - README and environment
template

**Milestone 2 --- Accounts and onboarding** - Supabase auth - Two-user
shared space - Profile setup and unit conversion - Calorie calculations

**Milestone 3 --- Food tracking** - Food search adapter/custom food -
Food details and quantity - Meal diary - Nutrition calculations - Photo
attachment

**Milestone 4 --- Activity and progress** - 12 monthly calendars -
Streak statistics - Weight logs and chart

**Milestone 5 --- Quality** - RLS verification - Unit and integration
tests - Loading/empty/error states - Android testing - iOS compatibility
check

After each milestone: 1. Run TypeScript checks. 2. Run lint/tests if
configured. 3. Fix errors before proceeding. 4. Summarise files changed
and functionality completed. 5. List any manual Supabase dashboard steps
or secrets still required.

## 13. Definition of done

The MVP is done only when: - The app launches on Android. - Both
accounts can sign in and join the same private space. - Each user can
complete onboarding and get their own calorie estimate. - Food can be
searched when a data source is configured, or entered as a custom
food. - Food can be logged, edited and deleted. - Daily calories and
macros calculate correctly. - Photos can be attached privately. - The 12
monthly grids show the correct green/grey dates. - Current and longest
streaks pass tests. - Both users can view permitted records but cannot
edit each other's records. - Dark and light themes work. - RLS policies
and calculation tests pass. - README setup instructions are sufficient
for a developer to run the project.

## 14. How to work

Be proactive and implement, not merely advise.

Do not: - Replace real functionality with hardcoded mock data without
clearly labelling it. - Claim integrations work without credentials and
an actual successful test. - invent nutrition values or AI results. -
expose secrets in client code. - weaken RLS to make the UI appear to
work. - silently change the product scope. - leave TypeScript errors
unresolved.

If an external API requires credentials that are not available,
implement the adapter interface, document the exact environment
variables and setup steps, and keep custom food entry usable.

Start by inspecting the repository and reading `PRD.md`, then implement
Milestone 1 and continue through the MVP milestones.
