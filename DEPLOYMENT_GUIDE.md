# Deployment

## The website

Every change merged to `main` is built and published to Cloudflare Pages by
[deploy-cloudflare.yml](.github/workflows/deploy-cloudflare.yml).

- GitHub Actions secrets hold the public `VITE_FIREBASE_*` settings and the Cloudflare token. `VITE_SENTRY_DSN` is
  optional: set it to receive error reports, or leave it out to keep them off.
- Private keys, such as `GEMINI_API_KEY` and the Firebase service account, belong only in the Cloudflare Pages
  settings. Never give a private key a name starting with `VITE_`: those values are published inside the website.

## Database rules

The website deployment does not publish database rules. After changing `database.rules.json` or `firestore.rules`:

```bash
firebase deploy --only database,firestore:rules --project ks2-learning-engine
```

## Emails

Confirmation and password-reset emails are sent through Resend from `noreply@demiwuraks2.co.uk`.

1. In Resend, add and verify the domain `demiwuraks2.co.uk`. Leave click tracking off.
2. In the Cloudflare Pages project, add the secret `RESEND_API_KEY`, then redeploy.
3. Optional: `EMAIL_FROM` changes the sender. Its domain must also be verified in Resend.

While any of this is missing, Firebase sends its own plain email instead. The site checks Resend again every five
minutes when someone needs an email, and switches to it once it works.
