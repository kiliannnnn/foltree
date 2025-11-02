import type { APIRoute } from "astro";
import { supabase } from "@/lib/supabase";

export const POST: APIRoute = async ({ cookies, request, redirect }) => {
    const formData = await request.formData();
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
        return new Response("Email and password are required", { status: 400 });
    }

    if (!supabase) {
        return new Response("Supabase client not initialized", { status: 500 });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return new Response(error.message, { status: 500 });
    }

    if (!data?.session) {
        return new Response("Authentication failed", { status: 401 });
    }

    const { access_token, refresh_token } = data.session;
    cookies.set("sb-access-token", access_token, {path: "/",});
    cookies.set("sb-refresh-token", refresh_token, { path: "/",});

    return redirect("/");
};