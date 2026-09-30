import { query } from "@solidjs/router";
import { getRequestEvent } from "solid-js/web";

/**
 * The signed-in user as the middleware resolved it. A server function rather
 * than reading `getRequestEvent()` directly, so it also answers after
 * client-side navigation, when there is no request event in the browser.
 */
export const getSession = query(async () => {
	"use server";
	const event = getRequestEvent();
	return {
		user: event?.locals.sb_user ?? null,
		isAdmin: event?.locals.isAdmin ?? false,
	};
}, "session");
