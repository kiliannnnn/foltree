import { createResource, Show, Suspense, ErrorBoundary } from "solid-js";
import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { LINK_MUTED } from "~/lib/styles";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";
import { TipCard } from "~/components/billing/TipCard";
import { fetchBillingProducts } from "~/lib/billing/client";
import { getSocialLinks } from "~/lib/socials";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "About",
		heading: "About Kilian",
		bio:
			"Hi — I'm Kilian, a French developer who particularly enjoys working with JavaScript and TypeScript to build awesome websites and more. I created Galaxy to speed up new projects with my favorite tools and practices.",
	},
	fr: {
		title: "À propos",
		heading: "À propos de Kilian",
		bio:
			"Bonjour, je m'appelle Kilian, je suis un développeur français qui aime particulièrement travailler avec JavaScript et TypeScript pour créer des sites web géniaux et bien plus encore. J'ai créé Galaxy afin d'accélérer la mise en place de nouveaux projets grâce à mes outils et pratiques préférés.",
	},
	es: {
		title: "Acerca",
		heading: "Acerca de Kilian",
		bio:
			"Hola, soy Kilian, un desarrollador francés al que le encanta trabajar con JavaScript y TypeScript para crear sitios web increíbles y mucho más. Creé Galaxy para acelerar nuevos proyectos con mis herramientas y prácticas favoritas.",
	},
	ja: {
		title: "役",
		heading: "Kilianについて",
		bio:
			"こんにちは。私はキリアンです。フランス人開発者として、特にJavaScriptとTypeScriptを使った素晴らしいウェブサイトなどの構築を楽しんでいます。お気に入りのツールと手法で新規プロジェクトを迅速に進めるため、Galaxyを作成しました。",
	},
};

export function AboutPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());
	const [tipProduct] = createResource(async () => (await fetchBillingProducts("tip"))[0]);

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-4xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>
					<p class="mb-6 text-lg text-muted-foreground">{copy.bio}</p>

					<div class="flex gap-4">
						{getSocialLinks().map((s) => (
							<a class={LINK_MUTED} href={s.href} aria-label={s.label}>
								<Icon name={s.icon} class="w-5 h-5 inline mr-2" />
								{s.label}
							</a>
						))}
					</div>

					{/* Billing is non-critical here: isolate it in its own Suspense so the
					    page renders immediately, and an ErrorBoundary so a billing failure
					    degrades gracefully instead of blanking the whole page. */}
					<ErrorBoundary fallback={null}>
						<Suspense>
							<Show when={tipProduct()?.customPrice}>
								<div class="mt-12">
									<TipCard product={tipProduct()!} />
								</div>
							</Show>
						</Suspense>
					</ErrorBoundary>
				</div>
			</section>
		</MainLayout>
	);
}

export default AboutPage;
