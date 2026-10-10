import { useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { LINK_MUTED } from "~/lib/styles";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";
import { getSocialLinks } from "~/lib/socials";

const copyByLang = {
	en: {
		title: "About",
		heading: "About Kilian",
		bio:
			"Hi — I'm Kilian, a French developer who particularly enjoys working with JavaScript and TypeScript to build awesome websites and more. I built Foltree because I kept retyping folder structures for READMEs, and recreating by hand the ones chat assistants suggested.",
	},
	fr: {
		title: "À propos",
		heading: "À propos de Kilian",
		bio:
			"Bonjour, je m'appelle Kilian, je suis un développeur français qui aime particulièrement travailler avec JavaScript et TypeScript pour créer des sites web géniaux et bien plus encore. J'ai créé Foltree parce que je retapais sans cesse des arborescences pour mes README, et recréais à la main celles que proposaient les assistants de chat.",
	},
	es: {
		title: "Acerca",
		heading: "Acerca de Kilian",
		bio:
			"Hola, soy Kilian, un desarrollador francés al que le encanta trabajar con JavaScript y TypeScript para crear sitios web increíbles y mucho más. Creé Foltree porque no paraba de reescribir estructuras de carpetas para mis README y de recrear a mano las que proponían los asistentes de chat.",
	},
	ja: {
		title: "について",
		heading: "Kilianについて",
		bio:
			"こんにちは。私はキリアンです。フランス人開発者として、特にJavaScriptとTypeScriptを使った素晴らしいウェブサイトなどの構築を楽しんでいます。README のためにフォルダ構成を何度も書き直したり、チャットアシスタントが提案した構成を手作業で作ったりしていたので、Foltree を作りました。",
	},
};

export function AboutPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];

	return (
		<MainLayout title={copy.title}>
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
				</div>
			</section>
		</MainLayout>
	);
}

export default AboutPage;
