import { useLocation } from "@solidjs/router";
import { resolveIconName } from "core";
import { getLangFromPathname, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getNavLinks } from "~/lib/links";
import { MENU, MENU_ITEM } from "~/lib/styles";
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
		<ul class={orientation === "vertical" ? `${MENU} items-center` : `${MENU} w-52 lg:w-auto lg:flex-row lg:items-center`}>
			{links.map(({ href, label, icon }) => {
				const isActive = href === location.pathname;
				const iconName = resolveIconName(icon, isActive);
				return (
					<li>
						<a
							href={href}
							aria-label={label}
							title={tooltip ? label : undefined}
							data-active={isActive}
							class={`${MENU_ITEM} justify-center`}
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
