import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getSocialLinks } from "~/lib/socials";
import { Icon } from "./Icon";
import { Lang } from "./Lang";
import { Nav } from "./Nav";
import { Avatar } from "./Avatar";
import { Theme } from "./ThemeIsland";

export interface SidebarProps {
	user: { id: string } | null;
	isAdmin: boolean;
}

export function Sidebar(props: SidebarProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);

	return (
		<aside class="fixed left-0 top-0 h-screen w-16 lg:w-64 bg-base-100 border-r border-base-200 flex flex-col z-20">
			{/* Top */}
			<div class="px-2 lg:px-4 py-3 border-b border-base-200">
				<div class="flex lg:flex-row flex-col items-center lg:items-center gap-3">
					<a href={getRelativeLocaleUrl(lang, "")} class="btn btn-ghost text-xl px-2 flex items-center justify-center gap-2">
						<Icon name="astronomia" class="w-8 h-8 lg:w-9 lg:h-9" />
						<span class="hidden lg:inline text-lg">Astronomia</span>
					</a>
					<div class="flex flex-col items-center gap-2 lg:ml-auto">
						<Avatar user={props.user} isAdmin={props.isAdmin} dropdown="dropdown-right" />
						<div class="lg:hidden flex items-center flex-col gap-2">
							<Theme />
							<Lang dropdown="dropdown-right" />
						</div>
					</div>
				</div>
				<div class="hidden lg:flex mt-3 justify-between gap-3">
					<Lang dropdown="dropdown-right" />
					<Theme />
				</div>
			</div>

			{/* Navigation */}
			<nav class="px-1 lg:px-2 py-3 flex-1 min-h-0 text-sm lg:text-base pb-2 flex flex-col justify-center items-center">
				<Nav orientation="vertical" tooltip={true} labelClass="hidden lg:inline" iconClass="w-6 h-6" />
			</nav>

			{/* Bottom */}
			<div class="px-2 lg:px-4 py-6 flex flex-col lg:border-t lg:border-base-200 grow justify-end min-h-28 lg:min-h-0 gap-3">
				<div class="hidden lg:flex flex-row gap-3 items-center">
					{getSocialLinks().map((s) => (
						<a class="link link-hover" href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">
							<Icon name={s.icon} class="w-5 h-5 inline" />
						</a>
					))}
					<a class="link link-hover" href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" aria-label="Surprise" target="_blank" rel="noopener noreferrer">
						🎸
					</a>
				</div>

				<div class="lg:hidden flex flex-col items-center gap-4">
					{getSocialLinks().map((s) => (
						<a class="link link-hover" href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">
							<Icon name={s.icon} class="w-5 h-5 inline" />
						</a>
					))}
					<a class="link link-hover" href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" aria-label="Surprise" target="_blank" rel="noopener noreferrer">
						🎸
					</a>
				</div>

				<div class="hidden lg:flex items-center gap-2 text-xs opacity-80">
					<a class="leading-tight text-inherit hover:underline whitespace-nowrap" href={getRelativeLocaleUrl(lang, tRoute("legal-info"))}>
						Copyright © {new Date().getFullYear()} All rights reserved
					</a>
				</div>

				<div class="lg:hidden flex flex-col items-center gap-2 mb-2">
					<a class="link link-hover" href={getRelativeLocaleUrl(lang, tRoute("legal-info"))} aria-label={t("footer.legal")}>
						<span class="text-xs">{t("footer.legal")}</span>
					</a>
					<a
						class="link link-hover text-xs [writing-mode:sideways-lr] [text-orientation:mixed] tracking-widest"
						href={getRelativeLocaleUrl(lang, tRoute("legal-info"))}
					>
						Copyright © {new Date().getFullYear()}
						<br /> All rights reserved
					</a>
				</div>

				<a class="btn btn-ghost" href={getRelativeLocaleUrl(lang, tRoute("legal-info"))} aria-label={t("footer.legal")}>
					<Icon name="legal" class="w-6 h-6" />
					<span class="hidden lg:inline">{t("footer.legal")}</span>
				</a>
			</div>
		</aside>
	);
}

export default Sidebar;
