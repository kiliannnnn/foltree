import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Terms of Use",
		heading: "Terms of Use",
		intro:
			"Welcome — these Terms of Use govern your access to and use of this website. Please read them carefully. This is informational content and not legal advice.",
		s1Title: "1. Acceptance of terms",
		s1: "By using this website, you agree to these Terms. If you do not agree, please do not use the site.",
		s2Title: "2. Access and use",
		s2: "Access to the site may be restricted or suspended at any time. You agree to use the site in compliance with applicable laws and these Terms.",
		s3Title: "3. Accounts",
		s3: "When you create an account, provide accurate information and keep your credentials secure. You are responsible for activity on your account.",
		s4Title: "4. User conduct",
		s4: "You must not misuse the site (e.g., attempt to gain unauthorized access, upload malware, post unlawful content). The site owner may remove content or suspend accounts that violate these Terms.",
		s5Title: "5. Intellectual property",
		s5: "The site's content (text, images, code, designs) is protected by copyright and other rights. You may not copy or reuse materials without permission, except as allowed by law.",
		s6Title: "6. External links",
		s6: "The site may link to third-party websites. We are not responsible for third-party content or practices.",
		s7Title: "7. Disclaimers and limitation of liability",
		s7: "The site is provided \"as is\" without warranties. To the maximum extent permitted by law, the owner disclaims liability for damages arising from use of the site.",
		s8Title: "8. Changes to these terms",
		s8: "We may update these Terms from time to time. Changes are effective when posted. Your continued use constitutes acceptance of the updated Terms.",
		s9Title: "9. Governing law",
		s9: "These Terms are governed by the laws of the country indicated on the site (see contact or legal pages). For formal disputes, consult a lawyer.",
		s10Title: "10. Contact",
		s10Prefix: "For questions about these Terms, contact:",
		email: "legal@example.com",
		footer: "This page provides general information and does not constitute legal advice. For formal legal advice, consult a qualified attorney.",
	},
	fr: {
		title: "Conditions Générales d’Utilisation (CGU)",
		heading: "Conditions Générales d’Utilisation (CGU)",
		intro:
			"Bienvenue — les présentes Conditions Générales d’Utilisation règlent votre accès et utilisation de ce site. Lire attentivement. Ceci est une information et non un conseil juridique.",
		s1Title: "1. Acceptation",
		s1: "En utilisant ce site, vous acceptez ces CGU. Si vous n'acceptez pas, n'utilisez pas le site.",
		s2Title: "2. Accès et utilisation",
		s2: "L'accès au site peut être restreint ou suspendu. Vous vous engagez à utiliser le site conformément à la loi et aux présentes CGU.",
		s3Title: "3. Comptes",
		s3: "Lors de la création d'un compte, fournissez des informations exactes et protégez vos identifiants. Vous êtes responsable des activités sur votre compte.",
		s4Title: "4. Comportement",
		s4: "N'abusez pas du site (accès non autorisé, téléchargement de logiciels malveillants, publication de contenus illicites). Le propriétaire peut supprimer des contenus ou suspendre des comptes en cas de violation.",
		s5Title: "5. Propriété intellectuelle",
		s5: "Le contenu du site (textes, images, code, design) est protégé. Toute réutilisation sans permission est interdite, sauf disposition légale contraire.",
		s6Title: "6. Liens externes",
		s6: "Le site peut pointer vers des sites tiers. Nous ne sommes pas responsables de leur contenu ou pratiques.",
		s7Title: "7. Exonération et limitation de responsabilité",
		s7: "Le site est fourni « tel quel ». Dans la mesure permise par la loi, le propriétaire décline toute responsabilité pour les dommages liés à l'utilisation du site.",
		s8Title: "8. Modifications",
		s8: "Nous pouvons modifier ces CGU. Les modifications prennent effet à leur publication. La poursuite de l'utilisation vaut acceptation.",
		s9Title: "9. Droit applicable",
		s9: "Ces CGU sont régies par le droit indiqué sur le site. Pour un litige formel, consultez un avocat.",
		s10Title: "10. Contact",
		s10Prefix: "Questions :",
		email: "legal@example.com",
		footer: "Ce document est informatif et ne constitue pas un conseil juridique. Pour un avis formel, consultez un professionnel du droit.",
	},
	es: {
		title: "Condiciones de uso",
		heading: "Condiciones de uso",
		intro:
			"Bienvenido — estas Condiciones de uso regulan el acceso y uso de este sitio. Lea con atención. Información general, no asesoramiento legal.",
		s1Title: "1. Aceptación",
		s1: "Al usar este sitio aceptas estas Condiciones. Si no estás de acuerdo, no uses el sitio.",
		s2Title: "2. Acceso y uso",
		s2: "El acceso puede ser restringido o suspendido. Debes usar el sitio conforme a la ley y estas Condiciones.",
		s3Title: "3. Cuentas",
		s3: "Al crear una cuenta, facilita información veraz y protege tus credenciales. Eres responsable de la actividad en tu cuenta.",
		s4Title: "4. Conducta",
		s4: "No abuses del sitio (acceso no autorizado, subir malware, publicar contenido ilícito). El propietario puede eliminar contenido o suspender cuentas que infrinjan estas Condiciones.",
		s5Title: "5. Propiedad intelectual",
		s5: "El contenido (texto, imágenes, código, diseño) está protegido por derechos de autor. No reutilices materiales sin permiso.",
		s6Title: "6. Enlaces externos",
		s6: "El sitio puede enlazar a terceros. No somos responsables de su contenido o prácticas.",
		s7Title: "7. Descargo de responsabilidad y limitación de responsabilidad",
		s7: "El sitio se ofrece \"tal cual\" sin garantías. En la mayor medida permitida por la ley, el propietario niega responsabilidad por daños derivados del uso del sitio.",
		s8Title: "8. Cambios",
		s8: "Podemos actualizar estas Condiciones. Los cambios entran en vigor al publicarse. El uso continuado indica aceptación.",
		s9Title: "9. Ley aplicable",
		s9: "Estas Condiciones se rigen por la ley indicada en el sitio. Para disputas formales, consulte a un abogado.",
		s10Title: "10. Contacto",
		s10Prefix: "Preguntas:",
		email: "legal@example.com",
		footer: "Información general — no sustituye un consejo jurídico. Para asesoramiento formal, consulte a un profesional.",
	},
	ja: {
		title: "利用規約",
		heading: "利用規約",
		intro: "ようこそ — 本利用規約は当サイトの利用に関するルールを定めます。注意してお読みください。これは法的助言ではありません。",
		s1Title: "1. 同意",
		s1: "本サイトの利用をもって、本利用規約に同意したものとみなします。同意されない場合はご利用をお控えください。",
		s2Title: "2. アクセスと利用",
		s2: "サイトへのアクセスは制限または停止されることがあります。適用法および本規約に従って利用してください。",
		s3Title: "3. アカウント",
		s3: "アカウント作成時は正確な情報を提供し、認証情報を安全に管理してください。アカウント上の活動はあなたの責任です。",
		s4Title: "4. 利用行為",
		s4: "不正アクセスやマルウェアのアップロード、違法な投稿など、サイトの悪用を行ってはなりません。違反があればコンテンツ削除やアカウント停止を行う場合があります。",
		s5Title: "5. 知的財産",
		s5: "サイトのコンテンツ（テキスト、画像、コード、デザイン等）は著作権等により保護されています。無断利用はできません。",
		s6Title: "6. 外部リンク",
		s6: "第三者サイトへのリンクが含まれる場合がありますが、それらの内容や慣行について責任を負いません。",
		s7Title: "7. 免責および責任の制限",
		s7: "サイトは現状有姿で提供されます。法律で許される最大限の範囲で、当方は利用に関連する損害について責任を負いません。",
		s8Title: "8. 規約の変更",
		s8: "本規約は随時改定されます。変更は掲載時に有効となります。継続利用は改定後の同意を意味します。",
		s9Title: "9. 準拠法",
		s9: "本規約はサイトに記載の法令に従います。正式な紛争については弁護士に相談してください。",
		s10Title: "10. お問い合わせ",
		s10Prefix: "本規約に関するお問い合わせ：",
		email: "legal@example.com",
		footer: "本ページは一般的な情報を提供するものであり、法的助言を目的とするものではありません。正式な助言は専門家にご相談ください。",
	},
};

export function TermsOfUsePage() {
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
					<p class="text-muted-foreground mb-4">{copy.s7}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s8Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s8}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s9Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s9}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s10Title}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.s10Prefix}{" "}
						<a class="text-primary underline" href={`mailto:${copy.email}`}>
							{copy.email}
						</a>
						.
					</p>

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default TermsOfUsePage;
