import type { APIRoute } from "astro";
import { createSupabaseServerClient } from "@/lib/supabase";

export const POST: APIRoute = async ({ request, redirect, cookies, locals }) => {
    const formData = await request.formData();
    const email = formData.get("email")?.toString();
    const password = formData.get("password")?.toString();

    if (!email || !password) {
        return new Response("Email and password are required", { status: 400 });
    }

    const supabase = locals.supabase ?? createSupabaseServerClient(request, cookies);
    if (!supabase) {
        return new Response("Supabase client not initialized", { status: 500 });
    }

    const { error } = await supabase.auth.signUp({
        email,
        password,
    });

    if (error) {
        return new Response(error.message, { status: 500 });
    }

    return redirect("/");
};