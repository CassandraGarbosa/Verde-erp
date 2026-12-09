# Verde ERP — Business Management Dashboard

A responsive, front-end ERP demonstration with an original forest-green, mint, and ivory interface. It is a static website and can be hosted with GitHub Pages without a build step.

## Demo modules

- Overview dashboard and sample KPIs
- Customer management (add, edit, delete, search)
- Product management (add, edit, delete, search)
- Human resources / employee directory
- Sales and payments
- Reports and CSV export
- Browser-local persistence using `localStorage`

## Demo sign-in and roles

| Role | Email | Password |
|---|---|---|
| Super Admin | `superadmin@verdeerp.com` | `verde123` |
| Admin | `admin@verdeerp.com` | `admin123` |
| User | `user@verdeerp.com` | `user123` |

- **Super Admin:** full demo access, including the User Management page and creating/deleting demo accounts.
- **Admin:** can add, edit, delete, search, and export business records; cannot manage accounts.
- **User:** view-only access to the business modules; cannot add, edit, or delete records.

The account list and passwords are stored in browser `localStorage`. These role checks are client-side demonstration behavior only. They are **not secure authentication or server-enforced authorization**; a visitor can inspect or modify browser data. Never use these credentials or this setup for real business data.

## Run locally

Open `index.html` in a modern browser. No package installation, build command, or backend is required. An internet connection is needed to load the optional Google Fonts; system fallbacks are used if they are unavailable.

## Publish on GitHub Pages

1. Create a GitHub repository named `verde-erp` (public is easiest for a class demonstration).
2. Upload **all files in this folder** to the repository root. Keep `index.html`, `styles.css`, `app.js`, `favicon.svg`, `.nojekyll`, and this README at the top level—not inside another nested folder.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select branch **main** and folder **/(root)**, then click **Save**.
6. Wait for the Pages deployment to finish. Open the URL shown in the Pages settings.

### Before submitting

- Open the published URL in a private/incognito window.
- Test all three demo accounts from the table above. The Super Admin account reveals the User Management navigation item.
- Test every navigation item, add/edit/delete, search, and CSV export.
- Refresh the page and confirm that records remain in the same browser.
- Check the site on both desktop and mobile widths.

## Important limitations

This project is a **front-end class/demo prototype**, not a production ERP system. Records are saved only in the current browser using `localStorage`; they are not shared with other users or devices and may be cleared by browser data cleanup. The three demo roles and their permissions are simulated in front-end JavaScript and browser storage; they do not provide real authentication or server-side access control. Do not use real patient, employee, customer, payment, or other confidential information. A real shared database requires a backend (for example, Supabase) and secure authentication/authorization rules.

All names, contacts, invoices, and business figures shown are sample demonstration data.
