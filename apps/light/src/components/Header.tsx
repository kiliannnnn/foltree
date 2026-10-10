import { useLocation } from "@solidjs/router";
import { Button } from "@galaxy/ui";
import { getLangFromPathname, getRelativeLocaleUrl } from "~/i18n/utils";
import { ICON_ACTION, POPOVER } from "~/lib/styles";
import { Icon } from "./Icon";
import { Nav } from "./Nav";
import { Lang } from "./Lang";
import { Avatar } from "./Avatar";
import { Theme } from "./ThemeIsland";

export interface HeaderProps {
	user: { id: string } | null;
	isAdmin: boolean;
}

export function Header(props: HeaderProps) {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);

	return (
		<header class="relative z-[100] grid min-h-16 grid-cols-[1fr_auto_1fr] items-center border-b border-[var(--border)] bg-[var(--surface)] px-3 sm:px-5">
			<div class="flex min-w-0 items-center gap-2 justify-self-start">
				<div class="group relative lg:hidden">
					<button type="button" aria-label="Open navigation menu" class={ICON_ACTION}>
						<Icon name="menu" class="w-6 h-6" />
					</button>
					<div tabindex={0} class={`${POPOVER} left-0 top-full mt-2 hidden group-focus-within:block`}>
						<Nav />
					</div>
				</div>
				<Button href={getRelativeLocaleUrl(lang, "")} variant="ghost" class="text-xl font-semibold">
					Galaxy
				</Button>
			</div>
			<nav class="hidden justify-self-center lg:flex">
				<Nav />
			</nav>
			<div class="flex min-w-0 items-center gap-3 justify-self-end">
				<div class="hidden sm:flex items-center gap-3">
					<Lang />
					<Theme />
				</div>
				<Avatar user={props.user} isAdmin={props.isAdmin} />
			</div>
		</header>
	);
}

export default Header;
