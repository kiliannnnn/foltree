import { createResource, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";
import { TipCard } from "~/components/billing/TipCard";
import { billingProvider } from "~/lib/billing";
import { getSocialLinks } from "~/lib/socials";
import { getLocals } from "~/lib/locals";
import { serverOnlySource } from "~/lib/serverOnly";

const copyByLang = {
	en: {
		title: "About",
		heading: "About Kilian",
		bio:
			"Hi — I'm Kilian, a French developer who particularly enjoys working with JavaScript and TypeScript to build awesome websites and more. I created Astronomia to speed up new projects with my favorite tools and practices.",
	},
	fr: {
		title: "À propos",
		heading: "À propos de Kilian",
		bio:
			"Bonjour, je m'appelle Kilian, je suis un développeur français qui aime particulièrement travailler avec JavaScript et TypeScript pour créer des sites web géniaux et bien plus encore. J'ai créé Astronomia afin d'accélérer la mise en place de nouveaux projets grâce à mes outils et pratiques préférés.",
	},
	es: {
		title: "Acerca",
		heading: "Acerca de Kilian",
		bio:
			"Hola, soy Kilian, un desarrollador francés al que le encanta trabajar con JavaScript y TypeScript para crear sitios web increíbles y mucho más. Creé Astronomia para acelerar nuevos proyectos con mis herramientas y prácticas favoritas.",
	},
	ja: {
		title: "役",
		heading: "Kilianについて",
		bio:
			"こんにちは。私はキリアンです。フランス人開発者として、特にJavaScriptとTypeScriptを使った素晴らしいウェブサイトなどの構築を楽しんでいます。お気に入りのツールと手法で新規プロジェクトを迅速に進めるため、Astronomiaを作成しました。",
	},
};

export function AboutPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const { user, isAdmin } = getLocals();
	const [tipProduct] = createResource(serverOnlySource, async () => (await billingProvider.products({ placement: "tip" }))[0]);

	return (
		<MainLayout title={copy.title} sidebar={false} user={user} isAdmin={isAdmin}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-4xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>
					<p class="text-lg text-muted-foreground mb-6">{copy.bio}</p>

					<div class="flex gap-4">
						{getSocialLinks().map((s) => (
							<a class="link link-hover" href={s.href} aria-label={s.label}>
								<Icon name={s.icon} class="w-5 h-5 inline mr-2" />
								{s.label}
							</a>
						))}
					</div>

					<Show when={tipProduct()?.customPrice}>
						<div class="mt-12">
							<TipCard product={tipProduct()!} />
						</div>
					</Show>
				</div>
			</section>
		</MainLayout>
	);
}

export default AboutPage;
