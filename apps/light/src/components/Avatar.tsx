import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { ICON_ACTION, MENU, MENU_ITEM, POPOVER } from "~/lib/styles";
import { Icon } from "./Icon";

export interface AvatarProps {
	user: { id: string } | null;
	isAdmin: boolean;
	dropdown?: string;
}

export function Avatar(props: AvatarProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);

	return (
		<div class="group relative">
			<button type="button" aria-haspopup="menu" aria-label="Account menu" class={ICON_ACTION}>
				{props.user ? (
					<Icon name="person_outline" class="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
				) : (
					<Icon name="person_fill" class="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
				)}
			</button>
			<ul tabindex={0} class={`${POPOVER} ${MENU} top-0 mt-0 hidden group-focus-within:block ${props.dropdown === "dropdown-right" ? "left-full ml-2" : "right-0 top-full mt-2"}`}>
				{props.isAdmin ? (
					<li>
						<a class={MENU_ITEM} href={getRelativeLocaleUrl(lang, tRoute("admin"))}>{t("auth.admin")}</a>
					</li>
				) : null}
				{props.user ? (
					<>
						<li>
							<a class={MENU_ITEM} href={getRelativeLocaleUrl(lang, tRoute("dashboard"))}>{t("auth.dashboard")}</a>
						</li>
						<li>
							<a class={MENU_ITEM} href="/api/auth/signout">{t("auth.signout")}</a>
						</li>
					</>
				) : (
					<>
						<li>
							<a class={MENU_ITEM} href={getRelativeLocaleUrl(lang, tRoute("signin"))}>{t("auth.signin")}</a>
						</li>
						<li>
							<a class={MENU_ITEM} href={getRelativeLocaleUrl(lang, tRoute("signup"))}>{t("auth.signup")}</a>
						</li>
					</>
				)}
			</ul>
		</div>
	);
}

export default Avatar;
