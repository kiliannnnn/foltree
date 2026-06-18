import type { JSX } from "solid-js";
import { useLocation } from "@solidjs/router";
import { Title, Meta, Link } from "@solidjs/meta";
import { getRequestEvent } from "solid-js/web";
import { isValidUrl, isInteger } from "core";
import { getLangFromPathname, getRouteFromPathname, useTranslations } from "~/i18n/utils";
import { getHreflangLinks } from "~/lib/hreflang";

export interface BaseLayoutProps {
	title?: string;
	description?: string;
	children?: JSX.Element;
}

function currentUrl(pathname: string): URL {
	const event = getRequestEvent();
	if (event) return new URL(event.request.url);
	return new URL(pathname, window.location.origin);
}

const RYBBIT_URL = import.meta.env.PUBLIC_RYBBIT_URL;
const RYBBIT_SITE_ID = import.meta.env.PUBLIC_RYBBIT_SITE_ID;

export function BaseLayout(props: BaseLayoutProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const route = getRouteFromPathname(location.pathname) ?? "";
	const t = useTranslations(lang);
	const description = props.description || (route ? (t as any)(`meta.${route}`) : (t as any)("meta.home"));
	const hreflangLinks = getHreflangLinks(currentUrl(location.pathname));

	return (
		<>
			<Title>{props.title}</Title>
			<Meta name="description" content={description} />
			{hreflangLinks.map((l) => (
				<Link rel="alternate" hreflang={l.hreflang} href={l.href} />
			))}
			{isValidUrl(RYBBIT_URL ?? "") && isInteger(RYBBIT_SITE_ID ?? "") ? (
				<script src={RYBBIT_URL} data-site-id={RYBBIT_SITE_ID} defer />
			) : null}
			{props.children}
		</>
	);
}

export default BaseLayout;
