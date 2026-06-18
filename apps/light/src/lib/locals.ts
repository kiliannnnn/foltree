import { getRequestEvent } from "solid-js/web";

export function getLocals() {
	const event = getRequestEvent();
	return {
		user: event?.locals.sb_user ?? null,
		isAdmin: event?.locals.isAdmin ?? false,
	};
}
