import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl } from "~/i18n/utils";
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
		<div class="navbar relative z-[100] bg-base-100">
			<div class="navbar-start">
				<div class="dropdown lg:hidden">
					<button tabindex={0} aria-label="Open navigation menu" class="btn btn-ghost">
						<Icon name="menu" class="w-6 h-6" />
					</button>
					<div tabindex={0} class="dropdown-content z-1">
						<Nav />
					</div>
				</div>
				<a href={getRelativeLocaleUrl(lang, "")} class="btn btn-ghost text-xl">
					Astronomia
				</a>
			</div>
			<div class="navbar-center hidden lg:flex">
				<Nav />
			</div>
			<div class="navbar-end space-x-3">
				<div class="hidden sm:flex items-center space-x-3">
					<Lang />
					<Theme />
				</div>
				<Avatar user={props.user} isAdmin={props.isAdmin} />
			</div>
		</div>
	);
}

export default Header;
