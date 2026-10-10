import { useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";

const copyByLang = {
	en: {
		title: "Cookie Policy",
		heading: "Cookie Policy",
		intro:
			"This Cookie Policy explains the types of cookies and similar technologies we use on this site, why we use them, and how you can manage them.",
		s1Title: "1. What are cookies?",
		s1: "Cookies are small text files stored on your device by your browser. They help the site remember preferences and improve your experience.",
		s2Title: "2. Cookies we use",
		theme: "Theme cookie",
		themeDesc: "— stores your light/dark theme preference so the site keeps the same appearance between visits.",
		prefs: "Editor preferences",
		prefsDesc: "— your Foltree settings (format, scan options, ignore patterns), kept in your browser's local storage and never sent anywhere.",
		rybbit: "Rybbit (analytics)",
		rybbitDesc:
			"— analytics are handled by a self-hosted Rybbit script loaded in the page head. Rybbit does not use cookies for analytics; server-side records are accessible only to the site owner and are used to improve the website. If enabled, anonymous usage data to measure site performance. We don't sell this data.",
		s3Title: "3. Managing cookies",
		s3: "You can control cookies via your browser settings (delete or block cookies). Blocking some cookies may affect site functionality (for example, theme persistence or session sign-in).",
		s4Title: "4. Rybbit & data visibility",
		s4: "We integrate a self-hosted Rybbit instance (hosted on the site owner's VPS). It is loaded via a script in the page head and performs analytics without using cookies. Server-side records are accessible only to the site owner and are used to improve the website.",
		s5Title: "5. Contact",
		s5Prefix: "Questions about cookies:",
		footer: "This is informational and not legal advice. For specific legal guidance consult a privacy professional.",
	},
	fr: {
		title: "Politique de cookies",
		heading: "Politique de cookies",
		intro: "Cette politique décrit les types de cookies utilisés sur ce site, pourquoi nous les utilisons et comment vous pouvez les gérer.",
		s1Title: "1. Que sont les cookies ?",
		s1: "Les cookies sont de petits fichiers texte stockés sur votre appareil par votre navigateur. Ils aident le site à retenir les préférences et à améliorer votre expérience.",
		s2Title: "2. Cookies que nous utilisons",
		theme: "Cookie de thème",
		themeDesc: "— conserve votre préférence clair/sombre.",
		prefs: "Préférences de l’éditeur",
		prefsDesc: "— vos réglages Foltree (format, options d’analyse, motifs à ignorer), conservés dans le stockage local de votre navigateur et jamais envoyés.",
		rybbit: "Rybbit (analytics)",
		rybbitDesc:
			"— les analytics sont gérés par un script Rybbit auto-hébergé chargé dans la balise head. Rybbit n'utilise pas de cookies pour l'analytics ; les enregistrements côté serveur ne sont consultables que par le propriétaire du site et servent à améliorer le site. Données anonymes pour mesurer les performances du site. Nous ne vendons pas ces données.",
		s3Title: "3. Gérer les cookies",
		s3: "Vous pouvez gérer les cookies via les paramètres de votre navigateur. Le blocage de certains cookies peut affecter le fonctionnement du site (par ex. thème ou session).",
		s4Title: "4. Rybbit & visibilité des données",
		s4: "Nous utilisons une instance Rybbit auto-hébergée (hébergée sur le VPS du propriétaire). Elle est intégrée via un script placé dans la balise head et fournit des analytics sans cookies. Les enregistrements côté serveur sont consultables uniquement par le propriétaire et servent à améliorer le site.",
		s5Title: "5. Contact",
		s5Prefix: "Questions concernant les cookies :",
		footer: "Ce document est informatif et non-conseil juridique. Pour des conseils, consultez un professionnel.",
	},
	es: {
		title: "Política de cookies",
		heading: "Política de cookies",
		intro: "Esta política describe los tipos de cookies usadas en este sitio, por qué las usamos y cómo puede gestionarlas.",
		s1Title: "1. ¿Qué son las cookies?",
		s1: "Las cookies son pequeños archivos de texto que su navegador almacena en su dispositivo. Ayudan al sitio a recordar preferencias y mejorar la experiencia.",
		s2Title: "2. Cookies que usamos",
		theme: "Cookie de tema",
		themeDesc: "— mantiene su preferencia claro/oscuro.",
		prefs: "Preferencias del editor",
		prefsDesc: "— tus ajustes de Foltree (formato, opciones de análisis, patrones a ignorar), guardados en el almacenamiento local del navegador y nunca enviados.",
		rybbit: "Rybbit (analytics)",
		rybbitDesc:
			"— las analíticas se gestionan mediante un script Rybbit autoalojado cargado en el head de la página. Rybbit no utiliza cookies para las analíticas; los registros del servidor solo pueden ser consultados por el propietario y se usan para mejorar el sitio. Datos anónimos para medir el rendimiento del sitio. No vendemos estos datos.",
		s3Title: "3. Gestionar cookies",
		s3: "Puede controlar las cookies desde la configuración de su navegador. Bloquear ciertas cookies puede afectar la funcionalidad del sitio (tema o sesión).",
		s4Title: "4. Rybbit y visibilidad de datos",
		s4: "Integramos una instancia Rybbit autoalojada (alojada en el VPS del propietario). Está integrada mediante un script en el head y realiza analíticas sin usar cookies. Los registros en el servidor solo son accesibles por el propietario y se usan para mejorar el sitio.",
		s5Title: "5. Contacto",
		s5Prefix: "Preguntas sobre cookies:",
		footer: "Documento informativo; no constituye consejo legal. Para asesoramiento, consulte a un profesional.",
	},
	ja: {
		title: "クッキーポリシー",
		heading: "クッキーポリシー",
		intro: "本ポリシーは、本サイトで使用するクッキーの種類、目的、および管理方法について説明します。",
		s1Title: "1. クッキーとは？",
		s1: "クッキーは、ブラウザがデバイスに保存する小さなテキストファイルです。サイトはこれによりユーザーの設定を記憶します。",
		s2Title: "2. 使用するクッキー",
		theme: "テーマ用クッキー",
		themeDesc: "— ライト/ダークの表示設定を保持します。",
		prefs: "エディタの設定",
		prefsDesc: "— Foltree の設定 (形式、スキャン設定、除外パターン)。ブラウザのローカルストレージに保存され、外部に送信されることはありません。",
		rybbit: "Rybbit（分析）",
		rybbitDesc:
			"— ページのheadで読み込まれるセルフホストのRybbitスクリプトで解析を行います。Rybbitは解析にクッキーを使用しません。サーバー側の記録はサイト所有者のみが閲覧でき、サイト改善に使用されます。サイトのパフォーマンス測定のための匿名データ。これらのデータは販売しません。",
		s3Title: "3. クッキーの管理",
		s3: "ブラウザ設定でクッキーを管理（削除、ブロック）できます。特定のクッキーを無効にすると、テーマの永続性やセッションなど、一部の機能に影響する可能性があります。",
		s4Title: "4. Rybbit とデータの可視性",
		s4: "当サイトは所有者のVPSでホストされたセルフホスト版Rybbitを、ページheadに挿入したスクリプトで統合しています。Rybbitはクッキーを使わずに解析を行い、サーバー側の記録はサイト所有者のみが閲覧でき、サイト改善に利用されます。",
		s5Title: "5. お問い合わせ",
		s5Prefix: "クッキーに関する質問：",
		footer: "本書は情報提供のみを目的としています。法的助言を必要とする場合は専門家にご相談ください。",
	},
};

export function CookiePolicyPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];

	return (
		<MainLayout title={copy.title}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="text-lg text-muted-foreground mb-4">{copy.intro}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s1Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s1}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s2Title}</h2>
					<ul class="list-disc ml-6 mb-4 text-muted-foreground">
						<li>
							<strong>{copy.theme}</strong> {copy.themeDesc}
						</li>
						<li>
							<strong>{copy.prefs}</strong> {copy.prefsDesc}
						</li>
						<li>
							<strong>{copy.rybbit}</strong> {copy.rybbitDesc}
						</li>
					</ul>

					<h2 class="text-lg font-semibold mt-6">{copy.s3Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s3}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s4Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s4}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s5Title}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.s5Prefix}{" "}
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

export default CookiePolicyPage;
