import { getRequestEvent } from "solid-js/web";

export default function NotFound() {
	const event = getRequestEvent();
	if (event) event.response.status = 404;

	return null;
}
