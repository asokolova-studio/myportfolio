# Alexandra Sokolova portfolio

Static site. No build step.

## Deploy on Vercel with GitHub
1. Unzip. Put everything (index.html, vercel.json, README.md and the _blob folder) at the top of a new GitHub repository. GitHub Desktop is easiest, because the website uploader only takes 100 files at a time.
2. On vercel.com: Add New > Project > import the repository.
3. Framework Preset: Other. Leave Build Command and Output Directory empty. Deploy.
4. Domains: Project > Settings > Domains > add asokolova.studio, then copy the DNS records Vercel shows into your domain's DNS settings.

Every push to the repository redeploys the site.

## Visit counter on Contact
It starts at 0 on the real site and stays hidden until it works. In the Vercel project: Storage > Create > Upstash for Redis (free plan) > connect it to this project > redeploy. api/visits.js does the counting; nothing else to set.

## Notes
- Pictures and models live in _blob/ and keep their original names, so index.html needs no changes. vercel.json gives each file its correct type.
- Owner-only tools (Move things, the change log, comments) and saving map pins across visitors need claude.ai, so they won't work on Vercel. The rest of the site does.
