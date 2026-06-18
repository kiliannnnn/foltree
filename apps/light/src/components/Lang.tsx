import { useLocation } from "@solidjs/router";
import { languages } from "~/i18n/ui";
import { getLangFromPathname, getRouteFromPathname, useTranslatedPath } from "~/i18n/utils";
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
		<div class={`dropdown relative z-[110] ${props.dropdown ?? "dropdown-top sm:dropdown-bottom dropdown-start sm:dropdown-end"}`}>
			<button
				tabindex={0}
				role="button"
				aria-haspopup="menu"
				aria-label={"Language: " + currentLabel}
				class="btn btn-ghost text-xs px-2 py-1 sm:px-3 sm:py-2 flex items-center gap-2"
			>
				<Icon name={flagName(lang)} class="w-5 h-5 sm:w-6 sm:h-6" />
				<span class="hidden lg:inline">{currentLabel}</span>
			</button>
			<ul tabindex={0} class="menu dropdown-content z-[120] w-36 rounded-box bg-base-100 p-1 text-xs shadow sm:w-52 sm:p-2">
				{languageEntries
					.filter((entry) => !entry.isCurrent)
					.map(({ locale, label, path }) => (
						<li>
							<a href={path} class="flex items-center gap-2">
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
