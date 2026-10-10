import { createAsync, useLocation } from "@solidjs/router";
import { Button } from "@galaxy/ui";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslationsRoute } from "~/i18n/utils";
import { getSession } from "~/lib/session";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";

const copyByLang = {
	en: {
		title: "Home",
		heading: "Welcome to Galaxy",
		description:
			"A fast, multi-language Astro starter template with theming, authentication, billing abstractions and useful integrations to bootstrap sites and dashboards.",
		about: "About the author",
		getStarted: "Get started",
	},
	fr: {
		title: "Accueil",
		heading: "Bienvenue sur Galaxy",
		description:
			"Un template Astro rapide et multilingue avec theming, authentification et intégrations utiles pour démarrer des sites et dashboards.",
		about: "À propos",
		getStarted: "Commencer",
	},
	es: {
		title: "Inicio",
		heading: "Bienvenido a Galaxy",
		description:
			"Una plantilla Astro rápida y multilingüe con theming, autenticación e integraciones útiles para iniciar sitios y dashboards.",
		about: "Acerca",
		getStarted: "Comenzar",
	},
	ja: {
		title: "ホーム",
		heading: "Galaxyへようこそ",
		description: "テーマ、認証、および便利な統合を備えた、高速で多言語対応のAstroテンプレートです。サイトやダッシュボードの立ち上げに最適です。",
		about: "著者について",
		getStarted: "始める",
	},
};

export function HomePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const tRoute = useTranslationsRoute(lang);
	const session = createAsync(() => getSession());
	const copy = copyByLang[lang];

	return (
		<MainLayout title={copy.title} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="flex-1 flex items-center justify-center">
				<div class="max-w-3xl text-center px-6 py-20">
					<Icon name="galaxy" class="w-16 h-16 mx-auto mb-6" />
					<h1 class="text-4xl sm:text-5xl font-extrabold leading-tight mb-4">{copy.heading}</h1>
					<p class="text-lg text-muted-foreground mb-8 mx-auto max-w-2xl">{copy.description}</p>

					<div class="flex flex-wrap justify-center gap-3">
						<Button href={getRelativeLocaleUrl(lang, tRoute("about"))} size="lg">
							{copy.about}
						</Button>
						<Button href={getRelativeLocaleUrl(lang, tRoute("signup"))} variant="secondary" size="lg">
							{copy.getStarted}
						</Button>
					</div>
				</div>
			</section>
		</MainLayout>
	);
}

export default HomePage;
