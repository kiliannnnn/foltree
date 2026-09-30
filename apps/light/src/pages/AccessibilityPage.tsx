import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Accessibility Statement",
		heading: "Accessibility Statement",
		intro:
			"We aim to make this website accessible to as many people as possible, including those with visual, hearing, motor or cognitive impairments. This statement describes the accessibility standards we follow and how to report problems.",
		standardsTitle: "Standards and compliance",
		standards:
			"We strive to meet WCAG 2.1 Level AA success criteria where practical. Some third-party content (embedded widgets, remote-hosted media) may not fully conform to these standards.",
		doneTitle: "What we have done",
		done: [
			"Semantic HTML structure and ARIA where necessary.",
			"Contrast checks for text and UI elements.",
			"Keyboard navigation support for interactive controls.",
			"Alternative text on meaningful images where appropriate.",
		],
		limitationsTitle: "Known limitations",
		limitations:
			"Some dynamically embedded content (third-party widgets) may not be fully accessible. We document known issues here and will update the site as fixes are implemented.",
		reportTitle: "Reporting accessibility problems",
		reportPrefix: "If you encounter an accessibility issue, please contact us at",
		reportSuffix:
			". Include the page URL, a description of the problem, and any assistive technology you were using.",
		procedureTitle: "Enforcement procedure",
		procedure:
			"We will acknowledge receipt within 5 business days and aim to respond with an estimated timeline for fixes. If you are unsatisfied, you may contact your local accessibility authority.",
		footer: "This statement is a template and should be tailored to your organization's real accessibility work and testing schedule.",
	},
	fr: {
		title: "Déclaration d’accessibilité",
		heading: "Déclaration d’accessibilité",
		intro:
			"Nous nous engageons à rendre ce site accessible au plus grand nombre, y compris les personnes ayant des déficiences visuelles, auditives, motrices ou cognitives. Cette déclaration décrit les normes suivies et la manière de signaler les problèmes.",
		standardsTitle: "Normes et conformité",
		standards:
			"Nous nous efforçons de respecter les critères de réussite WCAG 2.1 niveau AA lorsque cela est possible. Certains contenus tiers (widgets intégrés, médias hébergés à distance) peuvent ne pas être entièrement conformes.",
		doneTitle: "Mesures mises en place",
		done: [
			"Structure HTML sémantique et utilisation d'ARIA lorsque nécessaire.",
			"Contrôles de contraste pour le texte et les éléments de l'interface.",
			"Navigation clavier prise en charge pour les contrôles interactifs.",
			"Textes alternatifs sur les images significatives lorsque c'est approprié.",
		],
		limitationsTitle: "Limitations connues",
		limitations:
			"Certains contenus dynamiques intégrés (widgets tiers) peuvent ne pas être entièrement accessibles. Nous documentons les problèmes connus ici et mettons à jour le site au fur et à mesure des corrections.",
		reportTitle: "Signaler un problème d'accessibilité",
		reportPrefix: "Si vous rencontrez un problème d'accessibilité, veuillez nous contacter à",
		reportSuffix: ". Indiquez l'URL de la page, une description du problème et les technologies d'assistance utilisées.",
		procedureTitle: "Procédure de traitement",
		procedure:
			"Nous accusons réception dans un délai de 5 jours ouvrés et répondrons avec un calendrier estimé pour la correction. Si vous n'êtes pas satisfait, vous pouvez contacter l'autorité compétente en matière d'accessibilité de votre pays.",
		footer: "Cette déclaration est un modèle — adaptez-la aux mesures réelles et obligations locales avant publication.",
	},
	es: {
		title: "Declaración de accesibilidad",
		heading: "Declaración de accesibilidad",
		intro:
			"Nos esforzamos por hacer que este sitio web sea accesible para la mayor cantidad posible de personas, incluidas aquellas con discapacidades visuales, auditivas, motoras o cognitivas. Esta declaración describe las normas que seguimos y cómo reportar problemas.",
		standardsTitle: "Normas y conformidad",
		standards:
			"Tratamos de cumplir los criterios de éxito WCAG 2.1 nivel AA cuando sea práctico. Algunos contenidos de terceros (widgets integrados, medios alojados remotamente) pueden no ser totalmente conformes.",
		doneTitle: "Medidas implementadas",
		done: [
			"Estructura HTML semántica y uso de ARIA cuando es necesario.",
			"Comprobaciones de contraste para texto y elementos de la interfaz.",
			"Soporte de navegación por teclado para controles interactivos.",
			"Texto alternativo en imágenes significativas cuando procede.",
		],
		limitationsTitle: "Limitaciones conocidas",
		limitations:
			"Algunos contenidos dinámicos integrados (widgets de terceros) pueden no ser totalmente accesibles. Documentamos los problemas conocidos y actualizamos el sitio cuando implementamos correcciones.",
		reportTitle: "Reportar problemas de accesibilidad",
		reportPrefix: "Si encuentra un problema de accesibilidad, contáctenos en",
		reportSuffix: ". Incluya la URL de la página, una descripción del problema y cualquier tecnología de asistencia que estuviera usando.",
		procedureTitle: "Procedimiento de actuación",
		procedure:
			"Confirmaremos la recepción en un plazo de 5 días hábiles y responderemos con un calendario estimado para las correcciones. Si no está satisfecho, puede ponerse en contacto con la autoridad de accesibilidad local.",
		footer: "Esta declaración es una plantilla — adáptela según sus acciones reales y obligaciones locales antes de publicarla.",
	},
	ja: {
		title: "アクセシビリティ声明",
		heading: "アクセシビリティ声明",
		intro:
			"当サイトは、視覚・聴覚・運動・認知に障害のある方を含む、できるだけ多くの人にとって利用しやすいサイトを目指しています。この声明は、適合基準、取り組み内容、問題報告の方法を説明します。",
		standardsTitle: "基準と適合",
		standards:
			"当サイトは、可能な範囲で WCAG 2.1 レベル AA の達成を目指しています。ただし、サードパーティーの埋め込みコンテンツ等は完全に適合しない場合があります。",
		doneTitle: "実施済みの対策",
		done: [
			"意味論的な HTML 構造と必要に応じた ARIA の使用。",
			"テキストと UI 要素のコントラストチェック。",
			"キーボード操作でのナビゲーションのサポート。",
			"重要な画像への代替テキストの付与（適用される場合）。",
		],
		limitationsTitle: "既知の制限",
		limitations:
			"外部ウィジェットやリモートでホストされるメディアは、現時点で完全にアクセシブルでない場合があります。既知の問題は随時ここに記載し、修正を行います。",
		reportTitle: "問題の報告方法",
		reportPrefix: "アクセシビリティ上の問題を発見した場合は、ページの URL、問題の詳細、および使用している支援技術（スクリーンリーダー等）を記載の上、",
		reportSuffix: "までご連絡ください。",
		procedureTitle: "対応手順",
		procedure:
			"受領後 5 営業日以内に受領の旨を返信し、修正予定や見通しをお知らせします。改善に満足いただけない場合は、各国のアクセシビリティ当局にご相談ください。",
		footer: "この声明はテンプレートです。実際の取り組みとテスト結果に基づき、内容を編集してください。",
	},
};

export function AccessibilityPage() {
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

					<h2 class="text-lg font-semibold mt-6">{copy.standardsTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.standards}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.doneTitle}</h2>
					<ul class="list-disc ml-6 mb-4 text-muted-foreground">
						{copy.done.map((item) => (
							<li>{item}</li>
						))}
					</ul>

					<h2 class="text-lg font-semibold mt-6">{copy.limitationsTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.limitations}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.reportTitle}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.reportPrefix}{" "}
						<a class="text-primary underline" href="mailto:privacy@example.com">
							privacy@example.com
						</a>
						{copy.reportSuffix}
					</p>

					<h2 class="text-lg font-semibold mt-6">{copy.procedureTitle}</h2>
					<p class="text-muted-foreground mb-4">{copy.procedure}</p>

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default AccessibilityPage;
