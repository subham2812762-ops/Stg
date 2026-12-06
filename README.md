# STG Cloud

A starter personal cloud web app with email/password login, private photo uploads, and saved stories.

## Important
- This ZIP is the project source; it is not a hosted 20 GB storage service.
- Supabase free storage and bandwidth are limited and can change. 20 GB is not guaranteed free.
- Use an STG Cloud password different from your Gmail password.
- Keep the Supabase `service_role` secret key private. This app only uses the anon/publishable key.

## Setup
1. Create a Supabase project at https://supabase.com/.
2. Open Project Settings > API. Copy the Project URL and anon/publishable key.
3. Edit `app.js`; replace `PASTE_YOUR_SUPABASE_PROJECT_URL_HERE` and `PASTE_YOUR_SUPABASE_ANON_KEY_HERE`.
4. In Supabase, open SQL Editor and run all of `supabase/schema.sql`.
5. In Supabase Storage, create a **private** bucket named `photos`.
6. In Supabase Authentication > URL Configuration, add your deployed Vercel URL to Site URL and Redirect URLs.
7. Upload the files and folders from this ZIP to a GitHub repository (extract the ZIP first; do not upload the ZIP itself).
8. Import the repository in Vercel and deploy. No build command is needed; output is the project root.

## Phone tip
On Android, open Files / My Files > Downloads, tap the ZIP, choose Extract, then upload the extracted files to GitHub. If GitHub mobile upload is awkward, use the browser's desktop-site option.

## Included
- `index.html` — app layout
- `style.css` — styling
- `app.js` — login, photo upload/list/delete, stories
- `supabase/schema.sql` — database table and security policies
