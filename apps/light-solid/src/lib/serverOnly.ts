import { isServer } from "solid-js/web";

// Astro's pages were 100% server-rendered: page logic (including data fetching)
// never re-ran in the browser. Our SolidStart pages use plain <a href> for every
// link (no client-side route transitions), so there's never a reason for a
// createResource fetcher to run again after hydration — doing so just duplicates
// the request from the browser (hitting internal/CORS-blocked API hosts) for no
// benefit. Pass this as createResource's `source` to keep the SSR-resolved value
// and skip any client-side refetch.
export function serverOnlySource(): true | undefined {
	return isServer ? true : undefined;
}
