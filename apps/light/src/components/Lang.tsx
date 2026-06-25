import { useLocation } from "@solidjs/router";
import { Button } from "@galaxy/ui";
import { languages } from "~/i18n/ui";
import { getLangFromPathname, getRouteFromPathname, useTranslatedPath } from "~/i18n/utils";
import { MENU, MENU_ITEM, POPOVER } from "~/lib/styles";
import { Icon } from "./Icon";

export interface LangProps {
	dropdown?: string;
}

export function Lang(props: LangProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const route = getRouteFromPathname(location.pathname) ?? "";
	const translatePath = useTranslatedPath(lang);

	const languageEntries = Object.entries(languages).map(([locale, label]) => ({
		locale,
		label,
		isCurrent: locale === lang,
		path: translatePath(route, locale),
	}));

	const currentLabel = languageEntries.find((entry) => entry.isCurrent)?.label ?? lang;
	const flagName = (locale: string) => `flags/flag_${locale}`;

	return (
		<div class="group relative z-[110]">
			<Button
				variant="ghost"
				size="sm"
				role="button"
				aria-haspopup="menu"
				aria-label={"Language: " + currentLabel}
				iconLeft={<Icon name={flagName(lang)} class="w-5 h-5 sm:w-6 sm:h-6" />}
			>
				<span class="hidden lg:inline">{currentLabel}</span>
			</Button>
			<ul tabindex={0} class={`${POPOVER} ${MENU} hidden group-focus-within:block ${props.dropdown === "dropdown-right" ? "left-full top-0 ml-2" : "right-0 top-full mt-2"}`}>
				{languageEntries
					.filter((entry) => !entry.isCurrent)
					.map(({ locale, label, path }) => (
						<li>
							<a href={path} class={MENU_ITEM}>
								<Icon name={flagName(locale)} class="w-5 h-5 sm:w-6 sm:h-6" />
								<span>{label}</span>
							</a>
						</li>
					))}
			</ul>
		</div>
	);
}

export default Lang;
