# Verde ERP — Supabase-connected website

Responsive ERP frontend for customers, products, employees, sales, and reports. It uses Supabase Auth for sign-in and a Supabase Postgres table for shared records.

## Setup (required before first login)

1. Open the Supabase project configured in `app.js`.
2. Go to **SQL Editor**, create a new query, paste all contents of `supabase-setup.sql`, and run it.
3. Open **Authentication → Users → Add user** and create each user with an email and password. Enable email confirmation only if you plan to complete email verification.
4. After creating the first user, open SQL Editor and assign the Super Admin role using the example at the bottom of `supabase-setup.sql`, replacing the email with the actual account email.
5. Create other users in Authentication → Users. Their default role is `User`; change their role to `Admin` in `public.profiles` when appropriate.
6. Upload `index.html`, `styles.css`, `app.js`, `favicon.svg`, `supabase-setup.sql`, `.nojekyll`, and this README to the root of your GitHub repository.
7. Enable GitHub Pages from **Settings → Pages → Deploy from a branch → main → /(root)**.

## Roles

- **Super Admin:** read all ERP records and manage records; assign roles to users from Supabase SQL Editor / Table Editor.
- **Admin:** read, add, edit, and delete ERP records.
- **User:** read-only access to ERP records.

Supabase Row Level Security policies enforce record permissions. The browser contains only the Supabase project URL and publishable key. Never place a Supabase secret/service-role key in this repository.

## Notes

- User creation and role assignment are performed in the Supabase dashboard. This static GitHub Pages frontend does not expose privileged account-creation functions.
- Sample demo records are not automatically uploaded; add your real test records after logging in.
- The dashboard revenue chart and sample activity labels remain illustrative UI content; the customer/product/employee/sales lists and their CRUD actions use Supabase.
- Test with a User account to confirm edit/delete controls are hidden and Supabase rejects writes.
