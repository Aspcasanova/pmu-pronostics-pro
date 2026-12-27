# Google sign-in setup

The app's Google button uses Supabase OAuth with a server-side callback and cookie-backed session. A Google OAuth client must exist before the button can complete sign-in.

## Google Cloud OAuth client

Create a Web application OAuth client in Google Auth Platform. Add this authorized JavaScript origin for the current local preview:

```text
http://127.0.0.1:3035
```

Add this authorized redirect URI:

```text
https://zholcnkevfxirupuuwtk.supabase.co/auth/v1/callback
```

Keep the scopes to `openid`, `userinfo.email`, and `userinfo.profile`.

## Supabase provider

In Authentication → Sign In / Providers → Google, enable Google and enter the Google OAuth client ID and client secret. Keep the secret in Supabase's provider settings; do not put it in `NEXT_PUBLIC_*`, the repository, or browser code.

In Authentication → URL Configuration, set the current local Site URL to `http://127.0.0.1:3035` and add `http://127.0.0.1:3035/auth/callback` to the redirect allow list. Replace these local URLs with the final HTTPS app domain before public release.

The project callback URL is displayed in the Supabase Google provider page. Verify it matches the value registered in Google Cloud before saving.
