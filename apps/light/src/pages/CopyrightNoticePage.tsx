import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Copyright Notice",
		heading: "Copyright Notice",
		notice: "All rights reserved.",
		scopeTitle: "Scope of Copyright",
		scope:
			"All text, images, design, and other original content on this website are protected by copyright and other intellectual property laws unless otherwise stated.",
		permittedTitle: "Permitted uses",
		permitted:
			"You may view, share, and link to pages on this site for personal, non-commercial use provided you give appropriate credit and do not remove any copyright or other proprietary notices.",
		prohibitedTitle: "Prohibited uses",
		prohibited:
			"You may not reproduce, distribute, modify, create derivative works from, publicly display, or commercially exploit material from this site without express written permission.",
		thirdPartyTitle: "Third-party content",
		thirdParty:
			"Some content (images, embeds, icons) may be supplied under separate licenses from the original creators. Where required, attribution and links are provided alongside the relevant content.",
		trademarksTitle: "Trademarks",
		trademarks:
			"Product names, logos, and brands appearing on this site are the property of their respective owners. Use of these marks without permission may infringe trademark rights.",
		takedownTitle: "Copyright complaints / takedown",
		takedownPrefix:
			"If you believe your copyrighted work has been used on this site in a way that constitutes copyright infringement, please contact:",
		takedownSuffix: "Include sufficient detail to identify the copyrighted work and its location on the site.",
		creditsTitle: "Attribution & credits",
		credits:
			"Credits for third-party assets (icons, fonts, photos) are provided where applicable. If you have provided content and would like attribution added or changed, contact the email above.",
		footer: "This notice is not legal advice. If you need formal legal guidance, consult a qualified attorney.",
	},
	fr: {
		title: "Notice de droit d’auteur",
		heading: "Notice de droit d’auteur",
		notice: "Tous droits réservés.",
		scopeTitle: "Champ d'application",
		scope:
			"Tous les textes, images, le design et autres contenus originaux présents sur ce site sont protégés par le droit d'auteur et les lois sur la propriété intellectuelle, sauf mention contraire.",
		permittedTitle: "Utilisations autorisées",
		permitted:
			"Vous pouvez consulter, partager et créer des liens vers les pages de ce site à des fins personnelles et non commerciales, à condition de rendre crédit et de ne pas retirer les mentions de droits d'auteur.",
		prohibitedTitle: "Utilisations interdites",
		prohibited:
			"Il est interdit de reproduire, distribuer, modifier, créer des œuvres dérivées, afficher publiquement ou exploiter commercialement le contenu du site sans autorisation écrite préalable.",
		thirdPartyTitle: "Contenu tiers",
		thirdParty:
			"Certains contenus (images, icônes, médias intégrés) peuvent être fournis sous des licences distinctes. Les attributions nécessaires sont indiquées lorsqu'elles s'appliquent.",
		trademarksTitle: "Marques",
		trademarks:
			"Les noms de produits, logos et marques présents sur ce site appartiennent à leurs détenteurs respectifs. Leur utilisation sans autorisation peut constituer une atteinte aux droits de marque.",
		takedownTitle: "Signalement d'atteinte au droit d'auteur",
		takedownPrefix:
			"Si vous pensez qu'une de vos œuvres protégées par le droit d'auteur est utilisée sur ce site sans autorisation, veuillez contacter :",
		takedownSuffix: "Fournissez les informations nécessaires pour identifier l'œuvre et son emplacement.",
		creditsTitle: "Attribution & crédits",
		credits:
			"Les crédits pour les ressources tierces (icônes, polices, photos) sont fournis le cas échéant. Si vous avez fourni du contenu et souhaitez une attribution, contactez l'email ci-dessus.",
		footer: "Cette notice ne constitue pas un conseil juridique. Pour un avis formel, consultez un avocat spécialisé.",
	},
	es: {
		title: "Aviso de derechos de autor",
		heading: "Aviso de derechos de autor",
		notice: "Todos los derechos reservados.",
		scopeTitle: "Ámbito",
		scope:
			"Todos los textos, imágenes, diseño y otros contenidos originales de este sitio están protegidos por derechos de autor y otras leyes de propiedad intelectual, salvo indicación en contrario.",
		permittedTitle: "Usos permitidos",
		permitted:
			"Puedes ver, compartir y enlazar páginas de este sitio para uso personal y no comercial siempre que reconozcas la autoría y no elimines las menciones de derechos de autor.",
		prohibitedTitle: "Usos prohibidos",
		prohibited: "No está permitido reproducir, distribuir, modificar, crear obras derivadas ni explotar comercialmente el contenido del sitio sin permiso por escrito.",
		thirdPartyTitle: "Contenido de terceros",
		thirdParty: "Algunos contenidos (imágenes, iconos, medios) pueden estar bajo licencias de terceros. Se proporcionan las atribuciones y enlaces cuando corresponda.",
		trademarksTitle: "Marcas",
		trademarks:
			"Los nombres de productos, logotipos y marcas en este sitio pertenecen a sus respectivos propietarios. Su uso sin autorización puede infringir derechos de marca.",
		takedownTitle: "Notificación de infracción",
		takedownPrefix: "Si crees que se está utilizando tu obra con derechos de autor de forma no autorizada en este sitio, contacta a:",
		takedownSuffix: "e indica la obra y su ubicación.",
		creditsTitle: undefined as string | undefined,
		credits: undefined as string | undefined,
		footer: "Este aviso no constituye asesoramiento legal. Para asesoría formal, consulta con un abogado.",
	},
	ja: {
		title: "著作権表示",
		heading: "著作権表示",
		notice: "無断転載を禁じます。",
		scopeTitle: "適用範囲",
		scope: "本サイトのテキスト、画像、デザイン、その他のオリジナルコンテンツは、特に記載のない限り著作権によって保護されています。",
		permittedTitle: "利用について",
		permitted: "個人的かつ非営利の目的での参照、共有、リンクは許可されますが、著作権表示は削除しないでください。",
		prohibitedTitle: "禁止事項",
		prohibited: "無断での複製、配布、改変、派生物の作成、商用利用は固く禁止します。",
		thirdPartyTitle: "第三者コンテンツ",
		thirdParty: "画像やアイコンなど一部の素材は第三者のライセンス下にあります。該当する場合は出典を明記しています。",
		trademarksTitle: "商標",
		trademarks: "本サイトに表示される製品名・ロゴは各権利者に帰属します。無断使用は商標権の侵害となる可能性があります。",
		takedownTitle: "侵害の通報",
		takedownPrefix: "著作権侵害の疑いがある場合は、次の連絡先までご連絡ください：",
		takedownSuffix: "",
		creditsTitle: undefined as string | undefined,
		credits: undefined as string | undefined,
		footer: "本通知は法的助言ではありません。正式な助言が必要な場合は弁護士にご相談ください。",
	},
};

export function CopyrightNoticePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="text-lg text-muted-foreground mb-4">
						© {new Date().getFullYear()} John Doe. {copy.notice}
					</p>

					<h2 class="text-lg font-semibold mt-6">{copy.scopeTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.scope}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.permittedTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.permitted}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.prohibitedTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.prohibited}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.thirdPartyTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.thirdParty}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.trademarksTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.trademarks}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.takedownTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.takedownPrefix}{" "}
						<a class="text-primary underline" href="mailto:copyright@example.com">
							copyright@example.com
						</a>
						. {copy.takedownSuffix}
					</p>

					{copy.creditsTitle && (
						<>
							<h2 class="text-lg font-semibold mt-6">{copy.creditsTitle}</h2>
							<p class="text-muted-foreground mb-4">{copy.credits}</p>
						</>
					)}

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default CopyrightNoticePage;
