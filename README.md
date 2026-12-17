# Decrux Tech — Dex edition

Static marketing site for Decrux Tech (Regina, SK). Published from `main` by
GitHub Pages at https://decruxtech.com (CNAME), proxied through Cloudflare.

Pages: index, services, enterprise, home, business, industries, tools, about,
contact, privacy. Legacy URLs (contact-form, thanks, regina-it-support,
portfolio, insights) redirect to their new homes.

All imagery and fonts (Inter, OFL) are local. No third-party trackers.

Contact form: posts JSON to https://api.decruxtech.com/api/contact
(`decrux-forms` service on decrux-linux, behind a Cloudflare tunnel). The
service stores every request in SQLite and emails a notification. If the API
is unreachable, the page falls back to a pre-filled mailto draft.

Local preview: `python3 -m http.server 4199`
