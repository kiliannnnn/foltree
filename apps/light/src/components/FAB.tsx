import { useLocation } from "@solidjs/router";
import { resolveIconName } from "core";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getNavLinks } from "~/lib/links";
import { Icon } from "./Icon";
import { Lang } from "./Lang";
import { Theme } from "./ThemeIsland";

export interface FABProps {
	user: { id: string } | null;
	isAdmin: boolean;
}

export function FAB(props: FABProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);
	const links = getNavLinks(lang, t as any, tRoute as any);

	return (
		<div class="md:hidden">
			{/* Left: utilities (vertical stack) */}
			<div class="fab fixed bottom-4 left-4 z-50 w-max h-auto inline-flex flex-col-reverse items-center gap-2 overflow-visible">
				<button tabindex={0} role="button" aria-label="More" class="btn btn-circle btn-lg z-50">
					<Icon name="more_horizontal" class="w-6 h-6" />
				</button>

				<div class="fab-close btn btn-circle btn-lg btn-error">
					<Icon name="cross" class="w-6 h-6" />
				</div>

				<div class="tooltip tooltip-right" data-tip={t("theme")}>
					<div class="btn btn-circle btn-lg z-50">
						<Theme />
					</div>
				</div>

				<div class="tooltip tooltip-right" data-tip={t("language")}>
					<div class="btn btn-circle btn-lg z-50">
						<Lang dropdown="dropdown-right" />
					</div>
				</div>

				{props.isAdmin ? (
					<div class="tooltip tooltip-right" data-tip={t("auth.admin")}>
						<a class="btn btn-circle btn-lg z-50" href={getRelativeLocaleUrl(lang, tRoute("admin"))} aria-label={t("auth.admin")}>
							<Icon name="shield_check_outline" class="w-6 h-6" />
						</a>
					</div>
				) : null}

				{props.user ? (
					<>
						<div class="tooltip tooltip-right" data-tip={t("auth.dashboard")}>
							<a class="btn btn-circle btn-lg z-50" href={getRelativeLocaleUrl(lang, tRoute("dashboard"))} aria-label={t("auth.dashboard")}>
								<Icon name="person_outline" class="w-6 h-6" />
							</a>
						</div>
						<div class="tooltip tooltip-right" data-tip={t("auth.signout")}>
							<a class="btn btn-circle btn-lg z-50" href="/api/auth/signout" aria-label={t("auth.signout")}>
								<Icon name="logout" class="w-6 h-6" />
							</a>
						</div>
					</>
				) : (
					<>
						<div class="tooltip tooltip-right" data-tip={t("auth.signin")}>
							<a class="btn btn-circle btn-lg z-50" href={getRelativeLocaleUrl(lang, tRoute("signin"))} aria-label={t("auth.signin")}>
								<Icon name="login" class="w-6 h-6" />
							</a>
						</div>
						<div class="tooltip tooltip-right" data-tip={t("auth.signup")}>
							<a class="btn btn-circle btn-lg z-50" href={getRelativeLocaleUrl(lang, tRoute("signup"))} aria-label={t("auth.signup")}>
								<Icon name="person_add_outline" class="w-6 h-6" />
							</a>
						</div>
					</>
				)}

				<div class="tooltip tooltip-right" data-tip={t("footer.legal")}>
					<a class="btn btn-circle btn-lg z-50" href={getRelativeLocaleUrl(lang, tRoute("legal-info"))} aria-label={t("footer.legal")}>
						<Icon name="legal" class="w-6 h-6" />
					</a>
				</div>
			</div>

			<div class="fab fab-flower z-50">
				<button tabindex={0} role="button" aria-label="Open menu" class="btn btn-circle btn-lg">
					<Icon name="menu" class="w-6 h-6" />
				</button>

				<div class="fab-close btn btn-circle btn-lg btn-error">
					<Icon name="cross" class="w-6 h-6" />
				</div>

				{links.map(({ href, label, icon }) => {
					const isActive = href === location.pathname;
					const iconName = resolveIconName(icon, isActive);
					return (
						<div class="tooltip tooltip-left" data-tip={label}>
							<a class="btn btn-circle btn-lg z-50" href={href} aria-label={label}>
								<Icon name={iconName} class="w-6 h-6" />
							</a>
						</div>
					);
				})}
			</div>
		</div>
	);
}

export default FAB;
