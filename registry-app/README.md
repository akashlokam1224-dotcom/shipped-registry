# SHIPPED — Project Registry

A free, self-hosted registry for tracking every project your students deploy.
Students log in, submit their live project link, and it appears in a public
gallery once you approve it. Built with Next.js (deployed free on Vercel) and
Supabase (free database, auth, and hosting).

## What you get

- **Magic-link login** — no passwords, anyone with an email can log in.
- **Submission form** — name, URL, description, team, tech tags.
- **Review queue** — approve or decline submissions (admin only).
- **Public gallery** — searchable, filterable by tag, auto-generated live
  screenshots (no image upload needed), click a card to open the live site.
- **Copy list** — one click copies `Name — URL (Team)` for every visible
  project, ready to paste into email or Slack.

Total cost: **$0**, using Vercel's free Hobby plan and Supabase's free tier
(500MB database, 50,000 monthly active users — more than enough for a
classroom).

---

## 1. Set up Supabase (the database)

1. Go to [supabase.com](https://supabase.com) and create a free account and
   a new project (pick any name/region, save the database password
   somewhere).
2. Once the project is ready, go to **SQL Editor → New query**, paste the
   entire contents of `supabase/schema.sql` from this folder, and run it.
   This creates the `projects` table and its security rules.
3. Go to **Project Settings → API**. You'll need three values from this page
   in step 3 below:
   - `Project URL`
   - `anon public` key
   - `service_role` key (click "Reveal" — keep this one secret, never put it
     in client-side code)
4. Go to **Authentication → Providers** and confirm **Email** is enabled
   (it is by default). Go to **Authentication → URL Configuration** and set
   the **Site URL** to your future Vercel URL once you have it (you can
   update this later — see step 4).

## 2. Push this code to GitHub

1. Create a new, empty repository on GitHub (on your own account, not
   Artifex).
2. In this folder, run:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

## 3. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com), sign up/log in with the GitHub
   account you just pushed to (use your other Vercel account, not Artifex).
2. Click **Add New → Project**, import the repository.
3. Before deploying, expand **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | the Project URL from Supabase |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | the anon public key |
   | `SUPABASE_SERVICE_ROLE_KEY` | the service_role key |
   | `ADMIN_EMAILS` | your email (comma-separate for multiple admins) |

4. Click **Deploy**. In a minute or two you'll get a live URL like
   `shipped-registry.vercel.app`.

## 4. Connect the two together

Go back to Supabase → **Authentication → URL Configuration** and set the
**Site URL** to your real Vercel URL (and add it to **Redirect URLs** too).
This makes the magic-link login emails point to the right place.

## 5. Try it

1. Visit your Vercel URL, click **Log in**, enter your email — you'll get a
   magic link (check spam folder the first time).
2. Since your email is in `ADMIN_EMAILS`, you'll see **Review queue** in the
   nav. Submit a test project from **Submit project**, then approve it from
   the review queue — it'll show up on the gallery.
3. Give students the URL. Anyone can log in and submit; only approved
   projects go public; only admins can approve.

## Adding a custom domain (optional, still free)

In Vercel: **Project → Settings → Domains**, add a domain or subdomain you
own (e.g. `registry.yourdomain.com`) and follow the DNS instructions shown.
Vercel issues a free SSL certificate automatically.

## Notes

- Screenshots are generated live by a free third-party service
  (thum.io) — no storage or upload step needed. If a screenshot doesn't
  load right away, it's usually still rendering; refresh after a few
  seconds.
- To add or remove admins later, edit the `ADMIN_EMAILS` environment
  variable in Vercel (Project → Settings → Environment Variables) and
  redeploy.
- Security here is intentionally light — good for a classroom registry, not
  for sensitive data. Anyone who submits a project can only edit their own
  submission (nothing else); only emails in `ADMIN_EMAILS` can approve,
  decline, or delete.
