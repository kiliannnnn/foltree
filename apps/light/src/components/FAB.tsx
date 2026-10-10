import { createSignal, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { resolveIconName } from "core";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getNavLinks } from "~/lib/links";
import { FAB_BUTTON } from "~/lib/styles";
import { Icon } from "./Icon";
import { Lang } from "./Lang";
import { Theme } from "./ThemeIsland";

export function FAB() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);
	const links = getNavLinks(lang, t as any, tRoute as any);
	const [utilitiesOpen, setUtilitiesOpen] = createSignal(false);
	const [navOpen, setNavOpen] = createSignal(false);

	return (
		<div class="md:hidden">
			{/* Left: utilities (vertical stack) */}
			<div class="fixed bottom-4 left-4 z-50 inline-flex w-max flex-col-reverse items-center gap-2 overflow-visible">
				<button type="button" aria-label="More" class={`${FAB_BUTTON} z-50`} onClick={() => setUtilitiesOpen((open) => !open)}>
					<Icon name="more_horizontal" class="w-6 h-6" />
				</button>

				<Show when={utilitiesOpen()}>
					<button type="button" class={`${FAB_BUTTON} z-50 text-[var(--danger)]`} aria-label="Close utilities" onClick={() => setUtilitiesOpen(false)}>
						<Icon name="cross" class="w-6 h-6" />
					</button>

					<div title={t("theme")} class={`${FAB_BUTTON} z-50`}>
						<Theme />
					</div>

					<div title={t("language")} class={`${FAB_BUTTON} z-50`}>
						<Lang dropdown="dropdown-right" />
					</div>

					<a class={`${FAB_BUTTON} z-50`} href={getRelativeLocaleUrl(lang, tRoute("legal-info"))} aria-label={t("footer.legal")} title={t("footer.legal")}>
						<Icon name="legal" class="w-6 h-6" />
					</a>
				</Show>
			</div>

			<div class="fixed bottom-4 right-4 z-50 inline-flex flex-col-reverse items-center gap-2">
				<button type="button" aria-label="Open menu" class={FAB_BUTTON} onClick={() => setNavOpen((open) => !open)}>
					<Icon name="menu" class="w-6 h-6" />
				</button>

				<Show when={navOpen()}>
					<button type="button" aria-label="Close menu" class={`${FAB_BUTTON} text-[var(--danger)]`} onClick={() => setNavOpen(false)}>
						<Icon name="cross" class="w-6 h-6" />
					</button>

					{links.map(({ href, label, icon }) => {
						const isActive = href === location.pathname;
						const iconName = resolveIconName(icon, isActive);
						return (
							<a class={`${FAB_BUTTON} z-50`} href={href} aria-label={label} title={label} data-active={isActive}>
								<Icon name={iconName} class="w-6 h-6" />
							</a>
						);
					})}
				</Show>
			</div>
		</div>
	);
}

export default FAB;
