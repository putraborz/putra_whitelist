Putra Audio Whitelist - Vercel-ready (open)
===========================================

Deskripsi:
- Simple web interface for users to register their Roblox username.
- Serverless API at /api/whitelist converts username -> userId and stores whitelist.
- NOTE: Vercel serverless instances may not persist filesystem writes between cold starts.
  For reliable persistence use Supabase, Firebase, or another external DB.

Deploy:
1. Create a GitHub repo and commit all files.
2. Import the repo into Vercel (https://vercel.com/new).
3. Deploy. The site will be available at https://<your-project>.vercel.app

Endpoints:
- GET /api/whitelist   => { users: [userId, ...] }
- POST /api/whitelist  => { username: "..." }  returns { ok: true, userid: "..." }

If you want I can update the project to use Supabase (free tier) for persistence.
