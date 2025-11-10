import { supabase } from 'core';
import { sequence } from "astro:middleware";
import type { APIContext } from 'astro';
import { getLangFromUrl, useTranslationsRoute } from "@/i18n/utils";

interface NextFunction {
    (): Promise<Response>;
}

const adminWhitelist = import.meta.env?.ADMIN_WHITELIST
    ? import.meta.env.ADMIN_WHITELIST.split(',').map((s: string) => s.trim()).filter(Boolean)
    : [];

async function status({ url, rewrite }: APIContext, next: NextFunction): Promise<Response> {
    const response = await next();
    const errorPages: { [code: number]: string } = {
        401: "error/401",
        403: "error/403",
        404: "error/404",
        418: "error/418",
        503: "error/503"
    };

    const lang = getLangFromUrl(url);

    if (errorPages[response.status] && url.pathname !== errorPages[response.status]) {
        return rewrite(`${errorPages[response.status]}?l=${lang}`);
    }
    if (Object.values(errorPages).includes(url.pathname)) {
        return new Response(await response.text(), { status: parseInt(url.pathname.slice(1)), headers: response.headers });
    }
    return response;
}

async function auth({ locals, url, cookies, redirect }: APIContext, next: NextFunction): Promise<Response> {
    const pathname = url.pathname;
    const lang = getLangFromUrl(url);
    const tRoute = useTranslationsRoute(lang);

    // TODO : add your protected routes
    const protectedRoutes = [tRoute('/dashboard')];
    // TODO : add your admin routes
    const adminRoutes = [tRoute('/admin')];
    
    const accessToken = cookies.get("sb-access-token");
    const refreshToken = cookies.get("sb-refresh-token");

    let user: App.Locals['sb_user'] | null = null;
    if (supabase) {
        let session;
        try {
            if (refreshToken && accessToken) {
                session = await supabase.auth.setSession({
                    refresh_token: refreshToken.value,
                    access_token: accessToken.value,
                });
                if (session.error) {
                    cookies.delete("sb-access-token", { path: "/" });
                    cookies.delete("sb-refresh-token", { path: "/" });
                }
            }
        } catch (error) {
            cookies.delete("sb-access-token", { path: "/" });
            cookies.delete("sb-refresh-token", { path: "/" });
        }

        if (accessToken && refreshToken) {
            const { data, error } = await supabase.auth.getUser();
            if (error) {
                cookies.delete("sb-access-token", { path: "/" });
                cookies.delete("sb-refresh-token", { path: "/" });
            }
            if (data.user) {
                user = {
                    id: data.user.id,
                    email: data.user.email ?? "",
                    name: data.user.user_metadata?.name,
                    emailConfirmedAt: data.user.email_confirmed_at ?? "",
                    lastSignInAt: data.user.last_sign_in_at ?? "",
                    createdAt: data.user.created_at ?? "",
                    updatedAt: data.user.updated_at ?? "",
                };
            } else {
                user = null;
            }
        }
        locals.sb_user = user as App.Locals['sb_user'] | null;
    } else {
        locals.sb_user = null;
        cookies.delete("sb-access-token", { path: "/" });
        cookies.delete("sb-refresh-token", { path: "/" });

        if (protectedRoutes.includes(pathname)) {
            return new Response(null, { status: 401 });
        }

        if (adminRoutes.includes(pathname)) {
            return new Response(null, { status: 404 });
        }
        
        if (pathname.includes(tRoute('signin')) || pathname.includes(tRoute('signup'))) {
            return new Response(null, { status: 503 });
        }
    }

    if (protectedRoutes.includes(pathname) && !user) {
        return redirect(tRoute('/signin'));
    }

    if ((pathname === tRoute('/signup') || pathname === tRoute('/signin')) && user) {
        return redirect(tRoute('/'));
    }

    if (user && adminWhitelist.includes(user.id)) {
        locals.isAdmin = true;
    } else {
        locals.isAdmin = false;
        if (adminRoutes.includes(pathname)) {
            return new Response(null, { status: 403 });
        }
    }

    const response = await next();
    return response;
}

export const onRequest = sequence(status, auth);