import { UsersPanel } from "components";
import { useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslationsRoute } from "~/i18n/utils";
import { getLocals } from "~/lib/locals";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";

const copyByLang = {
	en: {
		title: "Home",
		heading: "Welcome to Astronomia",
		description:
			"A fast, multi-language Astro starter template with theming, authentication, billing abstractions and useful integrations to bootstrap sites and dashboards.",
		about: "About the author",
		getStarted: "Get started",
	},
	fr: {
		title: "Accueil",
		heading: "Bienvenue sur Astronomia",
		description:
			"Un template Astro rapide et multilingue avec theming, authentification et intégrations utiles pour démarrer des sites et dashboards.",
		about: "À propos",
		getStarted: "Commencer",
	},
	es: {
		title: "Inicio",
		heading: "Bienvenido a Astronomia",
		description:
			"Una plantilla Astro rápida y multilingüe con theming, autenticación e integraciones útiles para iniciar sitios y dashboards.",
		about: "Acerca",
		getStarted: "Comenzar",
	},
	ja: {
		title: "ホーム",
		heading: "Astronomiaへようこそ",
		description: "テーマ、認証、および便利な統合を備えた、高速で多言語対応のAstroテンプレートです。サイトやダッシュボードの立ち上げに最適です。",
		about: "著者について",
		getStarted: "始める",
	},
};

export function HomePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const tRoute = useTranslationsRoute(lang);
	const { user, isAdmin } = getLocals();
	const copy = copyByLang[lang];

	return (
		<MainLayout title={copy.title} user={user} isAdmin={isAdmin}>
			<section class="flex-1 flex items-center justify-center">
				<div class="max-w-3xl text-center px-6 py-20">
					<Icon name="astronomia" class="w-16 h-16 mx-auto mb-4" />
					<h1 class="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">{copy.heading}</h1>
					<p class="text-lg text-muted-foreground mb-8">{copy.description}</p>

					<div class="flex flex-wrap justify-center gap-4">
						<a class="btn btn-primary" href={getRelativeLocaleUrl(lang, tRoute("about"))}>
							{copy.about}
						</a>
						<a class="btn btn-ghost" href={getRelativeLocaleUrl(lang, tRoute("signup"))}>
							{copy.getStarted}
						</a>
					</div>
				</div>
			</section>
			{lang === "en" && (
				<div class="max-w-2xl mx-auto">
					<div class="mt-8">
						<UsersPanel />
					</div>
				</div>
			)}
		</MainLayout>
	);
}

export default HomePage;
