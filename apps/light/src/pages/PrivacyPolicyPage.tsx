import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Privacy Policy",
		heading: "Privacy Policy",
		intro: "This Privacy Policy explains how we collect, use, disclose, and protect your personal data when you use this website.",
		s1Title: "1. Data we collect",
		s1: "We may collect information you provide directly (e.g., contact forms) and data collected automatically (cookies, usage data).",
		s2Title: "2. How we use data",
		s2: "We use data to provide and improve services, respond to inquiries, send updates, and for security and analytics purposes.",
		s3Title: "3. Cookies and tracking",
		s3: "We use cookies and similar technologies for site functionality, analytics, and optionally for marketing. See our Cookie Policy for details.",
		s4Title: "4. Data sharing",
		s4: "We may share data with service providers (hosting, analytics, email) and where required by law. We do not sell personal data.",
		s5Title: "5. Your rights",
		s5: "Depending on your jurisdiction, you may have rights to access, correct, or delete your personal data. Contact us to exercise these rights.",
		s6Title: "6. Security",
		s6: "We take reasonable measures to protect personal data, but no system is completely secure. Report any concerns to our contact email.",
		s7Title: "7. Contact",
		s7Prefix: "Questions regarding privacy:",
		footer: "This policy is informational. For formal data protection advice, consult a privacy professional.",
	},
	fr: {
		title: "Politique de confidentialité",
		heading: "Politique de confidentialité",
		intro: "Cette politique explique comment nous collectons, utilisons, divulgons et protégeons vos données personnelles lorsque vous utilisez ce site.",
		s1Title: "1. Données collectées",
		s1: "Nous collectons les informations que vous fournissez directement (formulaires de contact) et les données collectées automatiquement (cookies, données d'utilisation).",
		s2Title: "2. Utilisation des données",
		s2: "Nous utilisons les données pour fournir et améliorer les services, répondre aux demandes, envoyer des mises à jour et pour la sécurité et l'analyse.",
		s3Title: "3. Cookies et suivi",
		s3: "Nous utilisons des cookies pour la fonctionnalité du site, l'analyse et, en option, le marketing. Voir la Politique de cookies pour les détails.",
		s4Title: "4. Partage des données",
		s4: "Nous pouvons partager des données avec des prestataires de services (hébergement, analytics, email) et lorsque la loi l'exige. Nous ne vendons pas les données personnelles.",
		s5Title: "5. Vos droits",
		s5: "Selon votre juridiction, vous pouvez demander l'accès, la rectification ou la suppression de vos données personnelles. Contactez-nous pour exercer ces droits.",
		s6Title: "6. Sécurité",
		s6: "Nous prenons des mesures raisonnables pour protéger les données, mais aucun système n'est totalement sécurisé. Signalez tout problème à notre adresse de contact.",
		s7Title: "7. Contact",
		s7Prefix: "Questions concernant la vie privée :",
		footer: "Ce document est informatif. Pour des conseils juridiques formels, consultez un professionnel de la confidentialité.",
	},
	es: {
		title: "Política de privacidad",
		heading: "Política de privacidad",
		intro: "Esta política explica cómo recopilamos, usamos, divulgamos y protegemos sus datos personales cuando utiliza este sitio web.",
		s1Title: "1. Datos que recopilamos",
		s1: "Recopilamos la información que usted proporciona directamente (formularios de contacto) y los datos recopilados automáticamente (cookies, datos de uso).",
		s2Title: "2. Uso de los datos",
		s2: "Usamos los datos para ofrecer y mejorar los servicios, responder consultas, enviar actualizaciones y para seguridad y análisis.",
		s3Title: "3. Cookies y seguimiento",
		s3: "Usamos cookies para funcionalidades del sitio, análisis y, opcionalmente, marketing. Consulte la Política de cookies para más detalles.",
		s4Title: "4. Compartir datos",
		s4: "Podemos compartir datos con proveedores de servicios (hosting, analytics, email) y cuando la ley lo requiera. No vendemos datos personales.",
		s5Title: "5. Sus derechos",
		s5: "Dependiendo de su jurisdicción, puede tener derechos para acceder, corregir o eliminar sus datos personales. Contáctenos para ejercer estos derechos.",
		s6Title: "6. Seguridad",
		s6: "Tomamos medidas razonables para proteger los datos, pero ningún sistema es completamente seguro. Informe cualquier problema a nuestro contacto.",
		s7Title: "7. Contacto",
		s7Prefix: "Preguntas sobre privacidad:",
		footer: "Este documento es informativo. Para asesoramiento legal, consulte a un profesional de privacidad.",
	},
	ja: {
		title: "プライバシーポリシー",
		heading: "プライバシーポリシー",
		intro: "本ポリシーは、本サイトの利用時に収集される個人データの取り扱い（収集、利用、開示、保護）について説明します。",
		s1Title: "1. 収集するデータ",
		s1: "お問い合わせフォーム等で提供される情報および自動的に収集されるデータ（クッキー、利用状況データ）を収集することがあります。",
		s2Title: "2. データの利用目的",
		s2: "サービス提供と改善、問合せ対応、更新情報の送信、セキュリティと分析のためにデータを使用します。",
		s3Title: "3. クッキーとトラッキング",
		s3: "機能性、分析、オプションのマーケティングのためにクッキー等の技術を使用します。クッキーの詳細はクッキーポリシーをご覧ください。",
		s4Title: "4. データの共有",
		s4: "ホスティング、分析、メールなどのサービスプロバイダーとデータを共有する場合があります。また法令により開示が必要な場合があります。個人データを販売することはありません。",
		s5Title: "5. 権利",
		s5: "居住国の法域に応じて、データへのアクセス、訂正、削除を要求する権利がある場合があります。権利行使についてはお問い合わせください。",
		s6Title: "6. セキュリティ",
		s6: "合理的な安全対策を講じていますが、100%の安全は保証できません。懸念がある場合はご連絡ください。",
		s7Title: "7. お問い合わせ",
		s7Prefix: "プライバシーに関するご質問：",
		footer: "本ポリシーは情報提供を目的としています。法的助言が必要な場合は専門家にご相談ください。",
	},
};

export function PrivacyPolicyPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="text-lg text-muted-foreground mb-4">{copy.intro}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s1Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s1}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s2Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s2}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s3Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s3}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s4Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s4}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s5Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s5}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s6Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s6}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s7Title}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.s7Prefix}{" "}
						<a class="text-primary underline" href="mailto:privacy@example.com">
							privacy@example.com
						</a>
						.
					</p>

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default PrivacyPolicyPage;
