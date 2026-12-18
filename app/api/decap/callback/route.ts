import { NextResponse, type NextRequest } from 'next/server';

/**
 * Step 2 of the /admin GitHub login: swap GitHub's code for a token and hand
 * it to the /admin window that opened this popup, using Decap's message
 * handshake. The token only ever goes to this site's own origin.
 */
export async function GET(req: NextRequest) {
    const code = req.nextUrl.searchParams.get('code');
    const state = req.nextUrl.searchParams.get('state');
    const expected = req.cookies.get('decap_oauth_state')?.value;
    const origin = req.nextUrl.origin;

    if (!code || !state || !expected || state !== expected) return reply(origin, 'error', { message: 'Login expired or was tampered with. Close this window and try again.' });

    const r = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
            client_id: process.env.DECAP_GITHUB_CLIENT_ID,
            client_secret: process.env.DECAP_GITHUB_CLIENT_SECRET,
            code,
            redirect_uri: new URL('/api/decap/callback', origin).toString(),
        }),
        cache: 'no-store',
    });
    const data = (await r.json().catch(() => ({}))) as { access_token?: string; error_description?: string };
    if (!data.access_token) return reply(origin, 'error', { message: data.error_description ?? 'GitHub did not return a token.' });
    return reply(origin, 'success', { token: data.access_token, provider: 'github' });
}

function reply(origin: string, status: 'success' | 'error', content: object) {
    const msg = `authorization:github:${status}:${JSON.stringify(content)}`;
    // JSON.stringify twice makes a safe JS string literal; </ is escaped so it can't close the script tag
    const js = (v: string) => JSON.stringify(v).replace(/</g, '\\u003c');
    const html = `<!doctype html><meta charset="utf-8"><title>Signing in…</title><p>Signing in… you can close this window if it stays open.</p>
<script>
(function () {
  var origin = ${js(origin)}, msg = ${js(msg)};
  function receive(e) {
    if (e.origin !== origin) return;
    window.opener.postMessage(msg, origin);
    window.removeEventListener('message', receive);
  }
  window.addEventListener('message', receive);
  window.opener && window.opener.postMessage('authorizing:github', origin);
})();
</script>`;
    const res = new NextResponse(html, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
    res.cookies.delete({ name: 'decap_oauth_state', path: '/api/decap' });
    return res;
}
