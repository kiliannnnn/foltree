import type { APIEvent } from "@solidjs/start/server";
import { setCookie, deleteCookie } from "h3";
import { createSupabaseServerClient } from "core";

export async function GET(event: APIEvent) {
	const cookieSetter = {
		set(name: string, value: string, options?: any) {
			setCookie(event.nativeEvent, name, value, options);
		},
	};
	const supabase = event.locals.supabase ?? createSupabaseServerClient(event.request, cookieSetter);
	if (!supabase) {
		return new Response("Supabase client not initialized", { status: 500 });
	}

	await supabase.auth.signOut();
	deleteCookie(event.nativeEvent, "sb-access-token", { path: "/" });
	deleteCookie(event.nativeEvent, "sb-refresh-token", { path: "/" });
	return Response.redirect(new URL("/signin", event.request.url), 303);
}
