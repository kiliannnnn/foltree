import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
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
		<div class={`dropdown ${props.dropdown ?? "dropdown-end"}`}>
			<button aria-haspopup="menu" aria-label="Account menu" class="btn btn-ghost btn-rounded-xl p-2 avatar">
				{props.user ? (
					<Icon name="person_outline" class="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
				) : (
					<Icon name="person_fill" class="w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8" />
				)}
			</button>
			<ul tabindex={0} class="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
				{props.isAdmin ? (
					<li>
						<a href={getRelativeLocaleUrl(lang, tRoute("admin"))}>{t("auth.admin")}</a>
					</li>
				) : null}
				{props.user ? (
					<>
						<li>
							<a href={getRelativeLocaleUrl(lang, tRoute("dashboard"))}>{t("auth.dashboard")}</a>
						</li>
						<li>
							<a href="/api/auth/signout">{t("auth.signout")}</a>
						</li>
					</>
				) : (
					<>
						<li>
							<a href={getRelativeLocaleUrl(lang, tRoute("signin"))}>{t("auth.signin")}</a>
						</li>
						<li>
							<a href={getRelativeLocaleUrl(lang, tRoute("signup"))}>{t("auth.signup")}</a>
						</li>
					</>
				)}
			</ul>
		</div>
	);
}

export default Avatar;
