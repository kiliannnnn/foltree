import type { APIEvent } from "@solidjs/start/server";
import { setCookie } from "h3";
import { createSupabaseServerClient } from "core";

export async function POST(event: APIEvent) {
	const formData = await event.request.formData();
	const email = formData.get("email")?.toString();
	const password = formData.get("password")?.toString();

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

	const { error } = await supabase.auth.signUp({ email, password });

	if (error) {
		return new Response(error.message, { status: 500 });
	}

	return Response.redirect(new URL("/", event.request.url), 303);
}
