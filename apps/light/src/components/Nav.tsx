import { useLocation } from "@solidjs/router";
import { resolveIconName } from "core";
import { getLangFromPathname, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getNavLinks } from "~/lib/links";
import { Icon } from "./Icon";

export interface NavProps {
	orientation?: "horizontal" | "vertical";
	tooltip?: boolean;
	labelClass?: string;
	iconClass?: string;
}

export function Nav(props: NavProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);
	const orientation = props.orientation ?? "horizontal";
	const tooltip = props.tooltip ?? false;
	const labelClass = props.labelClass ?? "";
	const iconClass = props.iconClass ?? "w-5 h-5";

	const links = getNavLinks(lang, t as any, tRoute as any);

	return (
		<ul
			class={
				orientation === "vertical"
					? "menu p-0 bg-base-100 items-center"
					: "menu px-1 lg:menu-horizontal sm:dropdown-content sm:bg-base-100 sm:rounded-box sm:z-1 sm:mt-3 w-52 lg:w-auto sm:p-2 sm:shadow bg-base-100"
			}
		>
			{links.map(({ href, label, icon }) => {
				const isActive = href === location.pathname;
				const iconName = resolveIconName(icon, isActive);
				return (
					<li>
						<a
							href={href}
							aria-label={label}
							data-tip={label}
							class={`flex items-center justify-center gap-2 w-auto ${tooltip ? "tooltip tooltip-right" : ""}`}
						>
							<Icon name={iconName} class={iconClass} />
							<span class={labelClass}>{label}</span>
						</a>
					</li>
				);
			})}
		</ul>
	);
}

export default Nav;
