# FORGE cloud setup

## 1. Create the data store

1. Create a free Supabase project.
2. Open SQL Editor and run the file supabase/schema.sql.
3. In Authentication > Providers, enable Email.
4. For fast testing, you may disable email confirmation. Re-enable it before sharing publicly.

## 2. Configure Netlify

Deploy this folder as a Netlify site with:

- Base directory: forge (only if the parent Workout folder is the repository root)
- Publish directory: dist
- Functions directory: netlify/functions

Add these environment variables in Netlify:

- SUPABASE_URL: Supabase project URL
- SUPABASE_ANON_KEY: Supabase publishable/anon key
- SUPABASE_SERVICE_ROLE_KEY: Supabase service-role key (server only)
- GEMINI_API_KEY: Gemini API key (server only)

Never put the service-role or Gemini keys in dist, Git, or chat.

## 3. What persists

Every change to the daily app state is stored under the signed-in user and India calendar date. Browser storage is only a local cache. The coach endpoint reads the prior seven daily snapshots and saves its returned plan for the signed-in user.

## 4. Before sharing

- Configure Supabase Auth redirect URLs with your Netlify domain.
- Keep Row Level Security enabled.
- Test account creation, sign-in, meal logging, refresh, then Coach review.
