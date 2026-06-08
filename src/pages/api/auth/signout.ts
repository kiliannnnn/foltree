import type { APIRoute } from "astro";
import { createSupabaseServerClient } from "@/lib/supabase";

export const GET: APIRoute = async ({ cookies, redirect, request, locals }) => {
    const supabase = locals.supabase ?? createSupabaseServerClient(request, cookies);
    if (!supabase) {
        return new Response("Supabase client not initialized", { status: 500 });
    }

    await supabase.auth.signOut();
    cookies.delete("sb-access-token", { path: "/" });
    cookies.delete("sb-refresh-token", { path: "/" });
    return redirect("/signin");
};