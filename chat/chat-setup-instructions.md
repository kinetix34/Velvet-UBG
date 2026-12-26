# Supabase chat setup

The Chat page uses an anonymous public room. It requires a Supabase project and a site served from localhost or HTTPS.

1. Create a Supabase project.
2. Run [`chat-schema.sql`](./chat-schema.sql) in the Supabase SQL Editor.
3. Copy the project's URL and its public anon/publishable key into [`chat-config.js`](./chat-config.js).
4. Serve the site over localhost or HTTPS, then open the Chat tab.

Never put a `service_role` key in `chat-config.js` or any browser code. Guest display names are not verified, and this scaffold has no server-side rate limiting or moderation. Add authentication and abuse controls before opening a public chat to visitors.
