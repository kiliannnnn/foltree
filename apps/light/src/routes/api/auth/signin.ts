import type { APIEvent } from "@solidjs/start/server";
import { setCookie } from "h3";
import { createSupabaseServerClient } from "core";

export async function POST(event: APIEvent) {
	const formData = await event.request.formData();
	const email = formData.get("email")?.toString();
	const password = formData.get("password")?.toString();
	const requestedReturn = formData.get("returnTo")?.toString();
	const returnTo = requestedReturn?.startsWith("/") && !requestedReturn.startsWith("//") ? requestedReturn : "/";

	if (!email || !password) {
		return new Response("Email and password are required", { status: 400 });
	}

	const cookieSetter = {
		set(name: string, value: string, options?: any) {
			setCookie(event.nativeEvent, name, value, options);
		},
	};
	const supabase = event.locals.supabase ?? createSupabaseServerClient(event.request, cookieSetter);
	if (!supabase) {
		return new Response("Supabase client not initialized", { status: 500 });
	}

	const { data, error } = await supabase.auth.signInWithPassword({ email, password });

	if (error) {
		return new Response(error.message, { status: 500 });
	}

	if (!data?.session) {
		return new Response("Authentication failed", { status: 401 });
	}

	return Response.redirect(new URL(returnTo, event.request.url), 303);
}
