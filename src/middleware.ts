import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyToken } from '@/lib/session';

export async function middleware(request: NextRequest) {
    const rawHost =
        request.headers.get('x-forwarded-host') ||
        request.headers.get('host') ||
        '';
    const host = rawHost.split(':')[0].toLowerCase().trim();
    const pathname = request.nextUrl.pathname;

    // Permanently redirect legacy relayworks.dev web traffic to neatline.dev (301)
    if (
        (host === 'relayworks.dev' || host === 'www.relayworks.dev') &&
        !pathname.startsWith('/api/cron/') &&
        pathname !== '/app-ads.txt' &&
        pathname !== '/ads.txt'
    ) {
        const destPath = pathname === '/blog' || pathname.startsWith('/blog/') ? '/projects' : pathname;
        const targetUrl = new URL(
            `${destPath}${request.nextUrl.search}`,
            'https://neatline.dev'
        );
        return NextResponse.redirect(targetUrl, 301);
    }

    // Redirect archived /blog routes cleanly to /projects
    if (pathname === '/blog' || pathname.startsWith('/blog/')) {
        return NextResponse.redirect(new URL('/projects', request.url), 301);
    }

    // Only run auth check on /admin routes
    if (pathname.startsWith('/admin')) {
        // Allow access to login and callback without session
        if (
            pathname === '/admin/login' ||
            pathname === '/admin/oauth2callback'
        ) {
            return NextResponse.next();
        }

        // Verify session for all other /admin routes
        const token = request.cookies.get('admin_session')?.value;
        const session = token ? await verifyToken(token) : null;

        if (!session) {
            return NextResponse.redirect(new URL('/admin/login', request.url));
        }

        // Sliding session: Extend cookie expiration
        const response = NextResponse.next();
        response.cookies.set('admin_session', token!, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 30, // 30 minutes
            path: '/',
        });

        return response;
    }

    return NextResponse.next();
}

export const config = {
    matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
};
