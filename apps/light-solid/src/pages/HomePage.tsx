import { UsersPanel } from "components";
import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslationsRoute } from "~/i18n/utils";
import { getLocals } from "~/lib/locals";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";

export function HomePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const tRoute = useTranslationsRoute(lang);
	const { user, isAdmin } = getLocals();

	return (
		<MainLayout title="Home" user={user} isAdmin={isAdmin}>
			<section class="flex-1 flex items-center justify-center">
				<div class="max-w-3xl text-center px-6 py-20">
					<Icon name="astronomia" class="w-16 h-16 mx-auto mb-4" />
					<h1 class="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">Welcome to Astronomia</h1>
					<p class="text-lg text-muted-foreground mb-8">
						A fast, multi-language Astro starter template with theming, authentication, billing abstractions and useful integrations to
						bootstrap sites and dashboards.
					</p>

					<div class="flex flex-wrap justify-center gap-4">
						<a class="btn btn-primary" href={getRelativeLocaleUrl(lang, tRoute("about"))}>
							About the author
						</a>
						<a class="btn btn-ghost" href={getRelativeLocaleUrl(lang, tRoute("signup"))}>
							Get started
						</a>
					</div>
				</div>
			</section>
			<div class="max-w-2xl mx-auto">
				<div class="mt-8">
					<UsersPanel />
				</div>
			</div>
		</MainLayout>
	);
}

export default HomePage;
