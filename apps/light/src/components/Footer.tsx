import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getSocialLinks } from "~/lib/socials";
import { LINK_MUTED } from "~/lib/styles";
import { Icon } from "./Icon";
import { Lang } from "./Lang";
import { Theme } from "./ThemeIsland";

const tipLabels: Record<string, string> = {
	en: "Leave a tip",
	fr: "Laisser un pourboire",
	es: "Dejar una propina",
	ja: "チップを送る",
};

export function Footer() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);
	const tipLabel = tipLabels[lang];

	return (
		<footer class="border-t border-[var(--border)] bg-[var(--surface)] px-6 py-8 text-[var(--text)] sm:px-10 sm:py-10">
			<div class="max-w-7xl mx-auto w-full">
				<div class="grid gap-8 grid-cols-1 sm:grid-cols-3 lg:grid-cols-[33%_1fr_1fr_1fr]">
					{/* Company */}
					<nav class="order-1 md:order-1 lg:order-2">
						<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text)]">{t("footer.company")}</h2>
						<ul class="mt-2 space-y-2">
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("about"))}>
									{t("nav.about")}
								</a>
							</li>
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("contact"))}>
									{t("nav.contact")}
								</a>
							</li>
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("accessibility"))}>
									{t("nav.accessibility")}
								</a>
							</li>
							<li>
								<a class={`${LINK_MUTED} text-sm opacity-75`} href={`${getRelativeLocaleUrl(lang, tRoute("about"))}#support`}>
									{tipLabel}
								</a>
							</li>
						</ul>
					</nav>

					{/* Legal */}
					<nav class="order-2 md:order-2 lg:order-3">
						<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text)]">{t("footer.legal")}</h2>
						<ul class="mt-2 space-y-2">
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("terms-of-use"))}>
									{t("nav.cgu")}
								</a>
							</li>
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("privacy"))}>
									{t("nav.privacy")}
								</a>
							</li>
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("cookies"))}>
									{t("nav.cookies")}
								</a>
							</li>
							<li>
								<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("legal-info"))}>
									{t("nav.legalInfo")}
								</a>
							</li>
						</ul>
					</nav>

					{/* Socials + utilities */}
					<div class="gap-4 order-3 md:order-3 lg:order-4">
						<h2 class="text-sm font-semibold uppercase tracking-wider text-[var(--text)]">{t("footer.social")}</h2>
						<div class="mt-2 space-y-2">
							{getSocialLinks().map((s) => (
								<a
									class={`${LINK_MUTED} flex items-center gap-2 transition-all duration-300 group`}
									href={s.href}
									aria-label={s.label}
									target="_blank"
									rel="noopener noreferrer"
								>
									<Icon name={s.icon} class="w-6 h-6 lg:w-5 lg:h-5 lg:grayscale lg:group-hover:grayscale-0 transition-all duration-300" />
									<span class="hidden lg:inline">{s.label}</span>
								</a>
							))}
						</div>
					</div>

					{/* Brand / copyright */}
					<div class="flex flex-col gap-4 order-4 lg:order-1 sm:col-span-3 lg:col-span-1 items-center text-center lg:items-start lg:text-left">
						<div class="w-full flex items-center justify-between gap-4">
							<div class="flex items-center gap-3">
								<Icon name="astronomia" class="w-16 h-16 lg:w-12 lg:h-12" />
								<div>
									<p class="font-bold">Astronomia</p>
									<p class="text-sm opacity-90">Exploring the sky, one page at a time</p>
								</div>
							</div>

							<div class="flex items-center gap-3">
								<Lang />
								<Theme />
							</div>
						</div>

						<div class="flex items-center justify-center gap-2 text-sm opacity-90 lg:justify-start">
							<a
								class={LINK_MUTED}
								href={getRelativeLocaleUrl(lang, tRoute("copyright"))}
								aria-label={t("nav.copyright")}
							>
								Copyright © {new Date().getFullYear()} All rights reserved
							</a>
							<a
								class="opacity-60 hover:opacity-100 transition-opacity duration-300"
								href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"
								target="_blank"
								rel="noopener noreferrer"
								aria-label="Easter egg"
							>
								🎸
							</a>
						</div>
					</div>
				</div>
			</div>
		</footer>
	);
}

export default Footer;
