# HelixUs --- Product Requirements Document (PRD)

**Document status:** Baseline product specification\
**Product name:** HelixUs (working name; renameable)\
**Platforms:** Android first, iOS-compatible\
**Primary users:** Two invited users (the owner and their girlfriend)\
**Product type:** Private nutrition, food diary and progress-tracking
mobile application

------------------------------------------------------------------------

## 1. Product vision

HelixUs is a private, two-person nutrition and fitness tracking
application inspired by the convenience of Healthify-style food logging,
with more detailed macro/micronutrient tracking and a GitHub-style daily
activity calendar.

The app helps each person understand what they eat, track nutrition
against personal goals, monitor weight trends and build a consistent
food-logging habit.

The product is designed for two people, not as a public social network
or a multi-tenant commercial SaaS product. Each person has independent
health/nutrition data and goals, while both can view the other's agreed
profile, food diary and progress.

### Product principles

1.  **Low-friction logging:** Search, select a serving size, save. Food
    photos can be added to entries.
2.  **Transparent estimates:** Explain that calorie, TDEE and
    image-based portion estimates are estimates, not medical
    measurements.
3.  **Nutrition detail:** Track calories, macros and available
    micronutrients.
4.  **Consistency over perfection:** One saved food entry makes that
    calendar day active.
5.  **Personal data separation:** Each user has independent targets and
    logs.
6.  **Reliable history:** Historical food entries preserve the nutrition
    values recorded at the time of logging.
7.  **Provider independence:** AI image recognition must not be tightly
    coupled to one AI vendor.

------------------------------------------------------------------------

## 2. Goals and non-goals

### 2.1 Product goals

-   Support two authenticated users in one private shared space.
-   Collect the information needed to estimate BMR and maintenance
    calories.
-   Let each user set a weight goal and optional timeline.
-   Provide daily calorie, macro and micronutrient summaries.
-   Allow food logging by search and manual/custom food entry.
-   Allow a photo to be attached to a food log.
-   Provide meal categories and quantity/serving selection.
-   Display 12 separate monthly activity calendars.
-   Turn a date green when at least one food entry has been saved for
    that local date.
-   Track current and longest consecutive-day streaks.
-   Support dark and light themes.
-   Work reliably on Android and retain iOS compatibility.

### 2.2 Non-goals for the initial release

-   Public profiles, followers, feeds or social networking.
-   Medical diagnosis, disease management or prescription/dietitian
    advice.
-   Wearable integrations.
-   Exercise calorie estimation as a core MVP feature.
-   Automatic meal plans or AI-generated diets.
-   Payments, subscriptions or commercial multi-tenant administration.
-   Guaranteed nutrition accuracy from a food photograph.
-   A full AI chat assistant.

------------------------------------------------------------------------

## 3. Target users and account model

### 3.1 Users

There are exactly two intended users: - **Owner:** Creates the private
shared space and invites the second user. - **Member:** Accepts the
invitation and creates their own profile.

Both users can view each other's agreed information. Each user owns and
edits their own profile, goals, food logs, weight logs and settings. Do
not merge the two people's nutrition totals.

### 3.2 Shared-space requirements

-   Create a `household` or `shared_space` record.
-   Allow exactly two active members for the initial product.
-   Require an invitation or secure invite code/link to join.
-   Both members can view each other's profile, food diary, weight
    progress and activity calendar.
-   Only the record owner can create, edit or delete their personal
    records.
-   Both users have independent calorie targets, macro targets, activity
    streaks and history.
-   Shared recipes may be added in a later release.
-   Access must be enforced by Supabase Row Level Security (RLS), not
    only by frontend checks.

### 3.3 Privacy controls

The app must clearly explain that the two members can see each other's
shared information. Provide a way to leave the shared space. Do not
expose records to anyone outside the two authenticated members.

------------------------------------------------------------------------

## 4. Platforms and technology

### 4.1 Recommended stack

  -----------------------------------------------------------------------
  Layer                               Technology
  ----------------------------------- -----------------------------------
  Mobile app                          React Native with Expo

  Language                            TypeScript

  Navigation                          Expo Router

  Backend                             Supabase

  Database                            PostgreSQL via Supabase

  Authentication                      Supabase Auth

  File storage                        Supabase Storage

  Secure backend logic                Supabase Edge Functions

  Client state                        Zustand

  Server state/cache                  TanStack Query

  Forms                               React Hook Form + Zod

  Local/offline database              Expo SQLite

  Charts                              Victory Native or another
                                      maintained React Native chart
                                      library

  Styling                             React Native StyleSheet or
                                      NativeWind

  Testing                             Jest/Vitest-compatible unit tests
                                      and React Native Testing Library;
                                      choose versions compatible with the
                                      Expo SDK
  -----------------------------------------------------------------------

Use current stable, mutually compatible package versions at
implementation time. Do not invent deprecated Expo commands or install
incompatible package versions.

### 4.2 Architecture

``` text
React Native + Expo + TypeScript
        |
        +-- UI / Navigation / State
        |     Expo Router
        |     Zustand
        |     TanStack Query
        |
        +-- Local persistence
        |     Expo SQLite
        |     Pending sync queue
        |
        +-- Supabase
              Authentication
              PostgreSQL
              Row Level Security
              Storage
              Edge Functions
                    |
                    +-- Food database adapters
                    |     USDA FoodData Central
                    |     Indian food datasets / IFCT where licensed/available
                    |     Open Food Facts
                    |
                    +-- AI provider gateway (future milestone)
                    |     Google Gemini API
                    |     OpenRouter API
                    |     Fireworks AI API
                    |
                    +-- Nutrition calculation services
```

### 4.3 AI provider architecture

AI image recognition is a planned feature, not a requirement for the
first MVP milestone.

When implemented, support selectable providers: - Google Gemini API -
OpenRouter API - Fireworks AI API

Use a common backend interface, for example `FoodVisionProvider`, so
providers can be swapped without changing food diary UI or nutrition
calculation logic.

All provider API keys must be stored server-side (Supabase secrets or
another secure backend secret store). Never ship provider keys in the
React Native bundle.

AI should identify likely food items and estimate portions. The app must
then let the user confirm or correct the result. Nutrient values should
be obtained from a food database where possible, not fabricated by the
vision model.

------------------------------------------------------------------------

## 5. Functional requirements

Priority labels: - **P0:** Required for MVP. - **P1:** Important next
release. - **P2:** Later enhancement.

### 5.1 Authentication and shared space

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  AUTH-01                 User can sign up and    P0
                          sign in using Supabase  
                          Auth.                   

  AUTH-02                 User can sign out and   P0
                          recover access using    
                          supported Supabase      
                          flows.                  

  AUTH-03                 Owner can invite one    P0
                          other user to a private 
                          shared space.           

  AUTH-04                 Second user can accept  P0
                          invitation and join.    

  AUTH-05                 Each user has an        P0
                          independent profile and 
                          nutrition data.         

  AUTH-06                 Both members can view   P0
                          each other's agreed     
                          records.                

  AUTH-07                 Only the owner of a     P0
                          personal record can     
                          edit/delete it.         

  AUTH-08                 User can leave the      P1
                          shared space.           
  -----------------------------------------------------------------------

### 5.2 Onboarding and personal profile

Collect: - Display name - Date of birth (derive age; do not store a
manually changing age as the source of truth) - Sex input used by the
selected BMR equation, with clear explanation - Height - Current
weight - Preferred units - Activity level - Primary goal: lose weight,
gain weight, maintain weight, improve nutrition, build muscle or general
wellness - Target weight when relevant - Desired timeline when relevant

Unit support: - Weight: kg and lb - Height: cm and ft/in - Food: g, kg,
ml, pieces, servings and user-defined serving sizes where available -
Energy: kcal and kJ

Store canonical values (kg, cm, grams/ml, kcal) and retain user display
preferences. Convert for display and input.

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  ONB-01                  Guided onboarding       P0
                          captures required       
                          personal data.          

  ONB-02                  User can select units   P0
                          during onboarding.      

  ONB-03                  User can change units   P0
                          later without changing  
                          the underlying stored   
                          quantity.               

  ONB-04                  User can edit profile   P0
                          details later.          

  ONB-05                  Explain why age,        P0
                          height, weight, sex     
                          equation input and      
                          activity level are      
                          requested.              

  ONB-06                  Validate realistic      P0
                          input ranges and show   
                          helpful errors.         
  -----------------------------------------------------------------------

### 5.3 BMR, TDEE and goal planning

Use Mifflin-St Jeor as an initial BMR estimate:

Male equation:
`BMR = 10 × weightKg + 6.25 × heightCm − 5 × ageYears + 5`

Female equation:
`BMR = 10 × weightKg + 6.25 × heightCm − 5 × ageYears − 161`

The onboarding must explain the equation's sex input and provide a
sensible alternative/manual approach if the user does not wish to use
either equation. Do not silently assign an equation.

Estimate TDEE: `TDEE = BMR × activityFactor`

Activity factors must be documented in code and presented as estimates.
Ask about usual daily activity, not only weekly workouts. Allow users to
review and adjust their activity selection.

Goal planning: - Maintenance: initial target is estimated TDEE. - Weight
loss: estimate a daily deficit from target-weight difference and
timeline. - Weight gain: estimate a daily surplus from target-weight
difference and timeline. - Show the calculation assumptions and an
estimated rate of change. - Warn when the requested timeline implies an
aggressive or unsuitable target. - Do not generate targets below a
configurable safety floor; the floor should be conservative and reviewed
by a qualified professional before production use. - Allow a user to
choose a safer timeline instead. - Re-estimate periodically from weight
trends; do not promise exact outcomes.

The app is a wellness tracker, not a medical device. Users who are
pregnant, under 18, have relevant medical conditions or a history of
disordered eating should be advised to seek qualified professional
guidance rather than relying on generic targets.

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  CAL-01                  Calculate and display   P0
                          estimated BMR.          

  CAL-02                  Calculate and display   P0
                          estimated               
                          TDEE/maintenance        
                          calories.               

  CAL-03                  Allow maintenance, loss P0
                          and gain goals.         

  CAL-04                  Calculate an estimated  P0
                          target from goal and    
                          timeline.               

  CAL-05                  Validate and warn about P0
                          aggressive targets.     

  CAL-06                  Allow target and        P0
                          activity level to be    
                          edited.                 

  CAL-07                  Store calculation       P1
                          inputs, formula version 
                          and result history.     

  CAL-08                  Adapt targets using     P2
                          weight trends.          
  -----------------------------------------------------------------------

### 5.4 Food database and search

MVP must support: - Search by food name. - Show matching food name,
brand/source where applicable and serving basis. - Show available
nutrition data and its source. - Select a gram quantity or available
serving. - Create custom foods when no suitable match exists. - Save
favourites/recent foods.

Potential data sources: - USDA FoodData Central for generic foods and
detailed nutrient data. - Indian Food Composition Tables (IFCT) or other
appropriately licensed Indian food datasets. - Open Food Facts for
packaged food/barcode data.

Before production, verify each source's licence, API terms, coverage,
rate limits and attribution requirements. Do not claim a food database
is complete. Nutrient availability varies by food.

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FOOD-01                 Search food database by P0
                          name.                   

  FOOD-02                 Display source and      P0
                          available nutrition     
                          information.            

  FOOD-03                 Select quantity in      P0
                          grams or supported      
                          serving units.          

  FOOD-04                 Convert serving         P0
                          quantity to canonical   
                          amount correctly.       

  FOOD-05                 Create and save custom  P0
                          food.                   

  FOOD-06                 Show recent and         P1
                          favourite foods.        

  FOOD-07                 Barcode scanning for    P2
                          packaged food.          
  -----------------------------------------------------------------------

### 5.5 Food diary and meal logging

Meal categories: - Breakfast - Lunch - Evening snacks - Dinner - Custom
meal

Each food log should capture: - User ID - Food ID or custom food
reference - Food name snapshot - Quantity and unit - Canonical
quantity - Meal category - Local calendar date - Timestamp - Nutrition
snapshot - Optional photo URL - Optional notes

Users can: - Add a food entry. - Edit quantity or meal. - Delete an
entry. - View a day's entries. - Attach a photo from camera/gallery. -
Add multiple foods to a meal. - See daily totals update after changes.

**Historical nutrition snapshot rule:** Store the nutrition values used
at the time the entry was saved. Later edits to a food database record
must not silently change previous diary totals.

  ID       Requirement                                            Priority
  -------- ------------------------------------------------------ ----------
  LOG-01   Add food to a meal and date.                           P0
  LOG-02   Edit and delete own food entries.                      P0
  LOG-03   View daily food diary grouped by meal.                 P0
  LOG-04   Attach a food image to an entry.                       P0
  LOG-05   Recalculate daily totals after create/update/delete.   P0
  LOG-06   Copy a previous meal/day.                              P1
  LOG-07   Save reusable meal templates.                          P1

### 5.6 Nutrition calculations and dashboard

For nutrients stored per 100g:
`consumedNutrient = (quantityGrams / 100) × nutrientPer100g`

For serving-based foods, use a verified serving weight or conversion. Do
not assume all pieces or bowls have a universal weight.

Track: - Energy: kcal (and optionally kJ) - Protein - Carbohydrates -
Total fat - Fibre - Sugar - Saturated fat where available - Sodium -
Potassium - Calcium - Iron - Magnesium - Zinc - Vitamins A, B1, B2, B3,
B6, B12, C, D, E and K - Folate - Phosphorus - Selenium - Other
nutrients supported by the source

Missing nutrients must be represented as unavailable/null, not as zero.
Clearly distinguish zero from unknown.

Dashboard: - Daily calorie target - Calories consumed - Remaining
calories (can be negative if over target) - Macro consumed vs target -
Meal list - Add-food action - Nutrition details - Date selector

Macro targets may be suggested using configurable proportions or a
qualified reference, but users must be able to edit them. Ensure macro
calorie totals are not misleading when fibre, alcohol or database
rounding is involved.

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  NUT-01                  Calculate nutrient      P0
                          totals from quantity    
                          and source data.        

  NUT-02                  Show daily calorie      P0
                          total and remaining     
                          amount.                 

  NUT-03                  Show protein,           P0
                          carbohydrate and fat    
                          totals.                 

  NUT-04                  Show available          P0
                          micronutrients.         

  NUT-05                  Distinguish unavailable P0
                          nutrients from zero.    

  NUT-06                  Show meal-level and     P0
                          food-level nutrition.   

  NUT-07                  Allow custom macro      P1
                          targets.                
  -----------------------------------------------------------------------

### 5.7 Activity calendar and streaks --- signature feature

The app must show **12 separate monthly grids**, January through
December, for a selected year.

Calendar rules: - Use the real number of days in each month
(28/29/30/31). - Align dates to the correct weekday. - Grey cell = no
saved food entry on that user's local calendar date. - Green cell = at
least one successfully saved food entry on that user's local calendar
date. - One entry is enough. There is no minimum calorie, meal or
entry-count requirement. - Multiple entries on one day still count as
one active day. - Tapping a date opens that user's food diary for that
date. - Current streak = consecutive active dates ending today; if today
is not active, show 0 under this strict definition. - Longest streak =
maximum consecutive active dates in the selected history. - Show total
active days and monthly consistency. - Support previous years and
preserve historical data. - Each user's calendar is calculated from
their own food logs. - Use a consistent user timezone for local date
boundaries; store timestamps in UTC and derive the local date using the
profile timezone.

Suggested activity colours: - Dark theme inactive: `#303030` - Light
theme inactive: `#E5E5E5` - Active: `#22C55E`

  ID       Requirement                                        Priority
  -------- -------------------------------------------------- ----------
  ACT-01   Show all 12 months for a selected year.            P0
  ACT-02   Render correct real calendar dates and weekdays.   P0
  ACT-03   Green when at least one food entry exists.         P0
  ACT-04   Grey when no food entry exists.                    P0
  ACT-05   Tap a day to open its diary.                       P0
  ACT-06   Calculate current streak and longest streak.       P0
  ACT-07   Calculate active days and monthly consistency.     P1
  ACT-08   Support historical years.                          P1

### 5.8 Weight tracking and progress

MVP: - Add a dated weight entry. - Display current, starting and target
weight. - Show a simple weight history chart. - Use weekly averages
where enough data exists. - Keep each user's weight history private to
the shared two-person space.

  ID        Requirement                           Priority
  --------- ------------------------------------- ----------
  PROG-01   Add/edit/delete own weight entries.   P0
  PROG-02   Display weight history chart.         P0
  PROG-03   Show current and target weight.       P0
  PROG-04   Show weekly average trend.            P1

### 5.9 Themes and design system

Support both dark and light themes. Allow system default and manual
selection.

Visual direction is inspired by the two user-provided references: -
Dark, premium, clean fitness/nutrition UI. - Rounded cards and clear
hierarchy. - Food photography used thoughtfully. - Simple onboarding
with progress indication and measurement selectors. - Avoid overcrowding
and tiny text.

Colour palette: - Main dark background: `#101010` - Dark card:
`#242424` - Primary yellow: `#FFD600` - Red/orange accent: `#FF5722` -
Activity green: `#22C55E` - Light background: `#F5F5F5` - Light card:
`#FFFFFF` - Muted text: theme-dependent accessible grey

Usage: - Yellow: primary actions, selected options and progress
emphasis. - Red/orange: food actions, calorie emphasis and warnings. -
Green: active calendar days and positive completion. - Green should
remain reserved for activity/completion semantics, not used as a general
competing brand accent.

Primary bottom navigation: 1. Home 2. Food 3. Progress 4. Activity 5.
Profile

### 5.10 Settings

-   Theme: system/dark/light.
-   Preferred weight, height, food and energy units.
-   Timezone.
-   Edit profile and goals.
-   Shared-space member details.
-   Sign out.
-   Data/privacy information.

------------------------------------------------------------------------

## 6. MVP scope

The first usable MVP should include:

1.  Expo React Native TypeScript project.
2.  Welcome, sign-up, login and two-person invite/join flow.
3.  Onboarding and editable user profile.
4.  Unit conversion.
5.  BMR/TDEE estimate and goal target setup with safety warnings.
6.  Supabase schema, authentication and RLS.
7.  Home dashboard.
8.  Food search using at least one configured data source, plus custom
    food entry.
9.  Food logging by grams and supported servings.
10. Meal categories and edit/delete.
11. Calories and macro calculations; display micronutrients where source
    data exists.
12. Attach a photo to a food log (AI recognition not required yet).
13. Twelve monthly activity grids with green/grey rules and streaks.
14. Weight logging and a basic progress chart.
15. Dark and light themes.

### Explicitly deferred from MVP

-   Gemini/OpenRouter/Fireworks live AI integrations.
-   AI portion recognition.
-   Barcode scanning.
-   Water tracking.
-   Exercise integrations.
-   Automated meal suggestions.
-   Advanced reports and exports.
-   Push notifications.
-   Shared recipe library.

The codebase should include a clean future AI provider interface and a
settings placeholder only if it does not delay the core MVP. Do not
pretend AI recognition works until a provider is actually integrated and
tested.

------------------------------------------------------------------------

## 7. Screen inventory

  Screen              Main content
  ------------------- -----------------------------------------------------------
  Welcome             Brand, short value proposition, start action
  Sign up / Login     Supabase authentication
  Join shared space   Invite acceptance and member confirmation
  Onboarding          Personal information, units, goals, activity
  Calorie setup       BMR, TDEE, maintenance and goal target
  Home                Calories, macros, meals and add-food action
  Food search         Search results, source and serving information
  Food details        Quantity, nutrients, meal and date selection
  Custom food         User-entered nutrition per 100g or serving
  Daily diary         Entries grouped by meal
  Progress            Weight history and goal summary
  Activity            12 monthly calendars and streak statistics
  Profile             Personal details and goals
  Settings            Theme, units, timezone, account and shared-space settings

------------------------------------------------------------------------

## 8. Data model (initial proposal)

Use UUID primary keys, timestamps, foreign keys and indexes. Add
`created_at` and `updated_at` where appropriate.

### Core tables

**profiles** - `id` UUID, references `auth.users.id` - `display_name` -
`date_of_birth` - `sex_for_bmr` (nullable/explicitly selected) -
`height_cm` - `current_weight_kg` - `timezone` -
`preferred_weight_unit` - `preferred_height_unit` -
`preferred_food_unit` - `preferred_energy_unit` - timestamps

**shared_spaces** - `id` - `name` - `created_by` - timestamps

**shared_space_members** - `id` - `shared_space_id` - `user_id` -
`role` - `status` - unique constraint for membership

**goals** - `id` - `user_id` - `goal_type` - `starting_weight_kg` -
`target_weight_kg` - `target_date` - `status` - timestamps

**nutrition_targets** - `id` - `user_id` - `bmr_kcal` - `tdee_kcal` -
`daily_calorie_target` - `protein_g` - `carbs_g` - `fat_g` -
`calculation_method` - `calculation_inputs` JSONB - `effective_from` -
timestamps

**foods** - `id` - `name` - `brand` - `source` - `source_food_id` -
`serving_description` - `serving_weight_g` - `nutrients_per_100g`
JSONB - `is_custom` - `created_by` - timestamps

**food_logs** - `id` - `user_id` - `food_id` nullable for custom
snapshot entries - `food_name_snapshot` - `meal_type` - `quantity` -
`quantity_unit` - `quantity_grams` - `local_date` - `logged_at` -
`nutrition_snapshot` JSONB - `notes` - timestamps

**food_photos** - `id` - `food_log_id` - `storage_path` - `created_at`

**weight_logs** - `id` - `user_id` - `weight_kg` - `local_date` -
`logged_at` - timestamps

**custom_food_servings** (optional in MVP if serving conversion is
stored on foods) - `id` - `food_id` - `label` - `weight_g`

### Data model rules

-   Use `auth.users.id` as the identity anchor.
-   Keep `user_id` on all personal records.
-   Enforce shared-space visibility through RLS policies joining
    authenticated membership.
-   Use owner-only write policies for personal records.
-   Store canonical numeric values in standard units.
-   Store nutrition snapshots in each food log.
-   Store UTC timestamps and a local date/timezone context.
-   Avoid storing a manually maintained streak counter as the source of
    truth. Derive streaks from active dates.
-   Validate JSON nutrient shape at the application/service boundary.

------------------------------------------------------------------------

## 9. Food data and nutrition quality

-   Every external food record should retain its source and source
    identifier.
-   Display a source/quality indicator where useful.
-   Prefer verified nutrient values over AI-generated values.
-   Preserve missing nutrient values as null/unknown.
-   Do not interpret missing data as zero.
-   For cooked composite dishes (e.g. biryani, dosa, curry), show that
    values vary by recipe and preparation.
-   Allow custom foods and recipes to improve personal accuracy.
-   Keep food API keys server-side when required.
-   Cache search results appropriately and respect provider terms and
    rate limits.

------------------------------------------------------------------------

## 10. AI food-image recognition (post-MVP)

### Desired user flow

1.  User takes or selects a food photo.
2.  Photo is uploaded to private storage or sent securely to a backend
    function.
3.  Backend calls the selected vision provider.
4.  Provider returns structured candidate foods, visible ingredients and
    estimated portion sizes.
5.  App maps candidates to food database records.
6.  App displays estimated quantities and confidence/uncertainty.
7.  User corrects food/quantity and confirms.
8.  Normal nutrition calculation service calculates the logged
    nutrients.
9.  User saves the entry.

### Provider abstraction

``` ts
type AIProviderName = "gemini" | "openrouter" | "fireworks";

interface FoodCandidate {
  name: string;
  estimatedQuantityGrams: number | null;
  ingredients: string[];
  confidence: number | null;
  notes: string[];
}

interface FoodVisionProvider {
  recognizeFood(image: {
    mimeType: string;
    base64: string;
  }): Promise<FoodCandidate[]>;
}
```

The exact provider SDK/request schema must be verified against current
provider documentation during implementation. Model availability, image
input, JSON output, pricing and rate limits can change.

AI estimates are uncertain. Do not claim that a single photo can
accurately determine hidden ingredients, oil quantity or exact weight.
Always require user confirmation.

------------------------------------------------------------------------

## 11. Security, privacy and reliability

-   Enable Supabase RLS on every user-owned table.
-   Test access using both user accounts and an unauthorised third
    account.
-   Keep service-role keys and AI provider keys out of the mobile app.
-   Use least-privilege Edge Functions.
-   Use private photo storage and signed URLs or authenticated access.
-   Validate all server inputs.
-   Do not log passwords, access tokens, private images or unnecessary
    personal data.
-   Provide a clear account deletion/export approach before production.
-   Handle offline writes without duplicating entries on sync.
-   Use stable client-generated IDs or idempotency keys for queued
    writes.
-   Make sync conflicts visible and resolve them predictably.
-   Handle timezone and daylight-saving changes correctly.
-   Back up database data according to the chosen Supabase plan and
    operational needs.

------------------------------------------------------------------------

## 12. Non-functional requirements and acceptance criteria

### Performance and usability

-   Main screens should show cached content quickly.
-   Search should have loading, empty and error states.
-   Forms must validate inputs and explain errors.
-   Buttons must have disabled/loading states where relevant.
-   Support small Android screens and accessibility font scaling.
-   Maintain readable contrast in both themes.

### Correctness

-   Unit conversion must be covered by tests.
-   BMR/TDEE calculations must be covered by deterministic tests.
-   Nutrient scaling must be tested with known examples.
-   Food log edit/delete must update daily totals.
-   Activity dates must be tested across month/year boundaries and leap
    years.
-   A day with one entry is green; a day with multiple entries is still
    one active day.
-   Each user's activity grid must be calculated from their own logs.
-   Current and longest streak logic must be tested against gaps and
    year boundaries.
-   Historical nutrient snapshots must not change when a food record is
    edited.

### Security acceptance

-   User A cannot read or mutate unrelated records.
-   User A and User B can read only the agreed shared-space records.
-   User A cannot edit or delete User B's personal logs.
-   A user outside the shared space cannot access either member's
    private data.
-   No privileged API key is present in the client bundle.

------------------------------------------------------------------------

## 13. Analytics and success measures

For a private app, use lightweight internal metrics only if useful and
privacy-conscious.

-   Number of active logging days per user.
-   Food logs created per week.
-   Percentage of days with at least one entry.
-   Number of successful food searches.
-   Food log creation failure rate.
-   Offline sync success/failure rate.
-   Time taken to add a food entry.

The primary product success signal is that both users can consistently
log food and review their nutrition and activity history without data
mixing or loss.

------------------------------------------------------------------------

## 14. Release roadmap

### MVP --- Foundation and daily tracking

-   Project setup and design system.
-   Authentication and shared two-person space.
-   Onboarding and calorie estimates.
-   Food search/custom food.
-   Food diary and nutrition calculations.
-   Food photo attachment.
-   Home dashboard.
-   Twelve-month activity calendar.
-   Weight tracking.
-   Dark and light themes.

### Release 1 --- Better food capture

-   AI provider gateway.
-   Gemini integration.
-   OpenRouter integration.
-   Fireworks integration.
-   Image-based food identification and user-confirmed portion
    estimates.
-   Improved Indian dish coverage.
-   Recent/favourite foods and meal templates.

### Release 2 --- Deeper tracking

-   Barcode scanning.
-   Water tracking.
-   Recipes and recipe serving calculations.
-   Better weekly/monthly reports.
-   Export to CSV/PDF.
-   Notifications and reminders.

### Release 3 --- Intelligence and integrations

-   Optional adaptive calorie targets based on trends.
-   Meal suggestions.
-   Wearable/health platform integrations where supported.
-   More advanced offline support.

------------------------------------------------------------------------

## 15. Open implementation decisions

These are implementation choices to confirm during development, not
blockers to starting the MVP:

-   Final app name and logo.
-   Which food database is the primary searchable source after
    licence/coverage review.
-   Exact activity multipliers and safe target guardrails, reviewed
    before production.
-   Whether the second user joins through email invitation or a one-time
    invite code.
-   Final chart library and Expo SDK-compatible versions.
-   Whether full offline food search is required or only offline logging
    of previously available foods.

------------------------------------------------------------------------

## 16. Definition of MVP complete

The MVP is complete when:

1.  Both intended users can create accounts and join the same private
    space.
2.  Both can complete onboarding and get independent calorie estimates.
3.  Each can search for foods or create custom foods.
4.  Each can log foods by quantity into meals.
5.  Daily calorie and macro totals calculate correctly.
6.  Available micronutrients are displayed without treating missing
    values as zero.
7.  Food photos can be attached to diary entries.
8.  Each user sees their own 12 monthly activity grids with correct
    green/grey days.
9.  Streak calculations work across month and year boundaries.
10. Both users can view each other's permitted information without being
    able to edit each other's personal records.
11. Dark and light themes work.
12. RLS and calculation tests pass.
13. The app runs on Android and remains compatible with iOS.

**End of PRD.**
