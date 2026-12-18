import { randomBytes } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Step 1 of the /admin GitHub login (Decap CMS): send the popup to GitHub.
 * Needs a GitHub OAuth App whose callback URL is <site>/api/decap/callback,
 * with its id and secret in DECAP_GITHUB_CLIENT_ID / DECAP_GITHUB_CLIENT_SECRET.
 */
export function GET(req: NextRequest) {
    const clientId = process.env.DECAP_GITHUB_CLIENT_ID;
    if (!clientId) return new NextResponse('Admin login is not set up: DECAP_GITHUB_CLIENT_ID is missing.', { status: 500 });

    const state = randomBytes(16).toString('hex');
    const url = new URL('https://github.com/login/oauth/authorize');
    url.searchParams.set('client_id', clientId);
    url.searchParams.set('redirect_uri', new URL('/api/decap/callback', req.nextUrl.origin).toString());
    // the repo is public; a private repo would need "repo"
    url.searchParams.set('scope', process.env.DECAP_GITHUB_SCOPE ?? 'public_repo');
    url.searchParams.set('state', state);

    const res = NextResponse.redirect(url);
    res.cookies.set('decap_oauth_state', state, { httpOnly: true, secure: true, sameSite: 'lax', path: '/api/decap', maxAge: 600 });
    return res;
}
