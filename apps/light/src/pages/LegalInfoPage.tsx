import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslationsRoute } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Legal & Useful Information",
		heading: "Legal & Useful Information",
		intro:
			"This page centralizes links and short summaries of the site's legal pages. Use these templates to adapt to your organization (replace placeholders like company name, address, VAT number, and contact email).",
		quickLinksTitle: "Quick links",
		links: {
			privacy: ["Privacy Policy", "explains personal data handling and rights (GDPR-ready)."],
			cookies: ["Cookie Policy", "details cookies used (theme, Supabase session) and cookieless analytics (Rybbit)."],
			legalNotice: ["Legal Notice", "publisher and hosting identification (required in several jurisdictions)."],
			copyright: ["Copyright Notice", "information about site copyright and rights."],
			termsOfUse: ["Terms of Use", "rules for using the site and services."],
			termsOfSale: ["Terms of Sale", "commercial conditions (if applicable)."],
			accessibility: ["Accessibility Statement", "accessibility commitments and contact."],
		},
		howToTitle: "How to use these templates",
		howTo:
			"These pages are written as starter templates. Replace the highlighted placeholders with your organization's details. If you operate in the EU, review the GDPR sections and add any data retention periods or processor subcontracts relevant to your integrations (Supabase, Rybbit).",
		contactTitle: "Contact & legal requests",
		contactPrefix: "For legal requests (data access, takedown, DMCA, accessibility complaints) contact:",
		contactSuffix: "Keep copies of correspondence and include clear identifiers (URLs, screenshots) when reporting issues.",
		footer: "These templates do not constitute legal advice. Consult a lawyer for jurisdiction-specific obligations before publishing.",
	},
	fr: {
		title: "Informations légales et utiles",
		heading: "Informations légales et utiles",
		intro:
			"Cette page centralise les liens et courts résumés des pages légales du site. Utilisez ces modèles pour les adapter à votre organisation (remplacez les éléments factices comme le nom de l'entreprise, l'adresse, le numéro de TVA et l'email de contact).",
		quickLinksTitle: "Liens rapides",
		links: {
			privacy: ["Politique de confidentialité", "explique le traitement des données personnelles et les droits des personnes concernées (conforme au RGPD)."],
			cookies: ["Politique de cookies", "détaille les cookies utilisés (thème, session Supabase) et l'analytique sans cookies (Rybbit)."],
			legalNotice: ["Mentions légales", "identification de l'éditeur et de l'hébergeur (obligatoire dans plusieurs juridictions)."],
			copyright: ["Avis de droits d'auteur", "informations sur le droit d'auteur du site et les droits associés."],
			termsOfUse: ["Conditions d'utilisation", "règles d'utilisation du site et des services."],
			termsOfSale: ["Conditions de vente", "conditions commerciales (le cas échéant)."],
			accessibility: ["Déclaration d'accessibilité", "engagements en matière d'accessibilité et contact."],
		},
		howToTitle: "Comment utiliser ces modèles",
		howTo:
			"Ces pages sont fournies comme modèles. Remplacez les éléments factices par ceux de votre organisation. Si vous opérez dans l'UE, revoyez les sections RGPD et ajoutez les durées de conservation ou les sous-traitants de traitement pertinents (Supabase, Rybbit).",
		contactTitle: "Contact et demandes légales",
		contactPrefix: "Pour les demandes légales (accès aux données, suppression, DMCA, réclamations d'accessibilité), contactez :",
		contactSuffix: "Conservez des copies des échanges et fournissez des identifiants clairs (URLs, captures) lors du signalement d'un problème.",
		footer: "Ces modèles ne constituent pas un conseil juridique. Consultez un avocat pour les obligations spécifiques à votre juridiction avant publication.",
	},
	es: {
		title: "Información legal y útil",
		heading: "Información legal y útil",
		intro:
			"Esta página centraliza los enlaces y breves resúmenes de las páginas legales del sitio. Use estas plantillas para adaptarlas a su organización (reemplace los marcadores como el nombre de la empresa, la dirección, el número de IVA y el correo de contacto).",
		quickLinksTitle: "Enlaces rápidos",
		links: {
			privacy: ["Política de privacidad", "explica el tratamiento de datos personales y los derechos de los interesados (compatible con GDPR)."],
			cookies: ["Política de cookies", "detalla las cookies utilizadas (tema, sesión de Supabase) y la analítica sin cookies (Rybbit)."],
			legalNotice: ["Aviso legal", "identificación del editor y del alojamiento (requerido en varias jurisdicciones)."],
			copyright: ["Aviso de derechos de autor", "información sobre derechos de autor del sitio y derechos asociados."],
			termsOfUse: ["Términos de uso", "reglas para el uso del sitio y los servicios."],
			termsOfSale: ["Condiciones de venta", "condiciones comerciales (si procede)."],
			accessibility: ["Declaración de accesibilidad", "compromisos de accesibilidad y contacto."],
		},
		howToTitle: "Cómo usar estas plantillas",
		howTo:
			"Estas páginas están escritas como plantillas iniciales. Reemplace los marcadores por los datos de su organización. Si opera en la UE, revise las secciones de GDPR y añada los periodos de conservación o subcontratistas de tratamiento pertinentes (Supabase, Rybbit).",
		contactTitle: "Contacto y solicitudes legales",
		contactPrefix: "Para solicitudes legales (acceso a datos, eliminación, DMCA, reclamaciones de accesibilidad) contacte a:",
		contactSuffix: "Conserve copias de la correspondencia e incluya identificadores claros (URLs, capturas) al reportar incidencias.",
		footer: "Estas plantillas no constituyen asesoramiento jurídico. Consulte a un abogado para obligaciones específicas de su jurisdicción antes de publicar.",
	},
	ja: {
		title: "法的情報と参考",
		heading: "法的情報と参考",
		intro:
			"このページは、サイトの法的ページへのリンクと簡単な概要をまとめたものです。組織に合わせるために、会社名、住所、VAT番号、連絡先メールなどのプレースホルダを置き換えてください。",
		quickLinksTitle: "クイックリンク",
		links: {
			privacy: ["プライバシーポリシー", "個人データの取り扱いと利用者の権利を説明します（GDPR対応）。"],
			cookies: ["クッキーポリシー", "使用されるクッキー（テーマ、Supabaseセッション）とクッキーレスの解析（Rybbit）を詳述します。"],
			legalNotice: ["法的通知", "発行者およびホスティングの識別（いくつかの法域で必須）。"],
			copyright: ["著作権に関する通知", "サイトの著作権および関連する権利についての情報。"],
			termsOfUse: ["利用規約", "サイトおよびサービスの利用ルール。"],
			termsOfSale: ["販売条件", "商取引に関する条件（該当する場合）。"],
			accessibility: ["アクセシビリティに関する声明", "アクセシビリティへの取り組みと連絡先。"],
		},
		howToTitle: "これらのテンプレートの使い方",
		howTo:
			"これらのページはスターターテンプレートです。組織の情報に置き換えてください。EUで運用する場合は、GDPRに関するセクションを確認し、保存期間や処理委託先（Supabase、Rybbit）を追加してください。",
		contactTitle: "連絡先と法的な要求",
		contactPrefix: "法的な要求（データアクセス、削除、DMCA、アクセシビリティに関する苦情）は次の宛先までご連絡ください:",
		contactSuffix: "やり取りのコピーを保管し、問題を報告する際は明確な識別子（URL、スクリーンショット）を添えてください。",
		footer: "これらのテンプレートは法的助言を提供するものではありません。公開前に、管轄に応じた義務について弁護士にご相談ください。",
	},
};

export function LegalInfoPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const tRoute = useTranslationsRoute(lang);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="text-lg text-muted-foreground mb-4">{copy.intro}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.quickLinksTitle}</h2>
					<ul class="list-disc ml-6 mb-4 text-muted-foreground">
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("privacy"))}>
								{copy.links.privacy[0]}
							</a>{" "}
							— {copy.links.privacy[1]}
						</li>
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("cookies"))}>
								{copy.links.cookies[0]}
							</a>{" "}
							— {copy.links.cookies[1]}
						</li>
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("legal-notice"))}>
								{copy.links.legalNotice[0]}
							</a>{" "}
							— {copy.links.legalNotice[1]}
						</li>
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("copyright"))}>
								{copy.links.copyright[0]}
							</a>{" "}
							— {copy.links.copyright[1]}
						</li>
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("terms-of-use"))}>
								{copy.links.termsOfUse[0]}
							</a>{" "}
							— {copy.links.termsOfUse[1]}
						</li>
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("terms-of-sale"))}>
								{copy.links.termsOfSale[0]}
							</a>{" "}
							— {copy.links.termsOfSale[1]}
						</li>
						<li>
							<a class="text-primary underline" href={getRelativeLocaleUrl(lang, tRoute("accessibility"))}>
								{copy.links.accessibility[0]}
							</a>{" "}
							— {copy.links.accessibility[1]}
						</li>
					</ul>

					<h2 class="text-lg font-semibold mt-6">{copy.howToTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.howTo}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.contactTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.contactPrefix}{" "}
						<a class="text-primary underline" href="mailto:privacy@example.com">
							privacy@example.com
						</a>
						. {copy.contactSuffix}
					</p>

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default LegalInfoPage;
