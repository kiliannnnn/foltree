import { useLocation } from "@solidjs/router";
import { Button } from "@galaxy/ui";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { getSocialLinks } from "~/lib/socials";
import { LINK_MUTED } from "~/lib/styles";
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
		<aside class="fixed left-0 top-0 z-20 flex h-screen w-16 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:w-64">
			{/* Top */}
			<div class="border-b border-[var(--border)] px-2 py-3 lg:px-4">
				<div class="flex lg:flex-row flex-col items-center lg:items-center gap-3">
					<Button href={getRelativeLocaleUrl(lang, "")} variant="ghost" class="px-2" iconLeft={<Icon name="astronomia" class="w-8 h-8 lg:w-9 lg:h-9" />}>
						<span class="hidden lg:inline text-lg font-semibold">Astronomia</span>
					</Button>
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
			<div class="flex min-h-28 grow flex-col justify-end gap-3 px-2 py-6 lg:min-h-0 lg:border-t lg:border-[var(--border)] lg:px-4">
				<div class="hidden lg:flex flex-row gap-3 items-center">
					{getSocialLinks().map((s) => (
						<a class={LINK_MUTED} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">
							<Icon name={s.icon} class="w-5 h-5 inline" />
						</a>
					))}
					<a class={LINK_MUTED} href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" aria-label="Surprise" target="_blank" rel="noopener noreferrer">
						🎸
					</a>
				</div>

				<div class="lg:hidden flex flex-col items-center gap-4">
					{getSocialLinks().map((s) => (
						<a class={LINK_MUTED} href={s.href} aria-label={s.label} target="_blank" rel="noopener noreferrer">
							<Icon name={s.icon} class="w-5 h-5 inline" />
						</a>
					))}
					<a class={LINK_MUTED} href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" aria-label="Surprise" target="_blank" rel="noopener noreferrer">
						🎸
					</a>
				</div>

				<div class="hidden lg:flex items-center gap-2 text-xs opacity-80">
					<a class="leading-tight text-inherit hover:underline whitespace-nowrap" href={getRelativeLocaleUrl(lang, tRoute("legal-info"))}>
						Copyright © {new Date().getFullYear()} All rights reserved
					</a>
				</div>

				<div class="lg:hidden flex flex-col items-center gap-2 mb-2">
					<a class={LINK_MUTED} href={getRelativeLocaleUrl(lang, tRoute("legal-info"))} aria-label={t("footer.legal")}>
						<span class="text-xs">{t("footer.legal")}</span>
					</a>
					<a
						class={`${LINK_MUTED} text-xs [writing-mode:sideways-lr] [text-orientation:mixed] tracking-widest`}
						href={getRelativeLocaleUrl(lang, tRoute("legal-info"))}
					>
						Copyright © {new Date().getFullYear()}
						<br /> All rights reserved
					</a>
				</div>

				<Button href={getRelativeLocaleUrl(lang, tRoute("legal-info"))} variant="ghost" aria-label={t("footer.legal")} iconLeft={<Icon name="legal" class="w-6 h-6" />}>
					<span class="hidden lg:inline">{t("footer.legal")}</span>
				</Button>
			</div>
		</aside>
	);
}

export default Sidebar;
