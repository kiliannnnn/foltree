import { clientOnly } from "@solidjs/start";
import { useLocation } from "@solidjs/router";
import { For } from "solid-js";
import { Icon } from "~/components/Icon";
import { MainLayout } from "~/components/MainLayout";
import { getLangFromPathname } from "~/i18n/utils";

const WebWorkbench = clientOnly(() => import("~/components/WebWorkbench"));

const REPO = "https://github.com/kiliannnnn/foltree";

const copyByLang = {
	en: {
		title: "Foltree — folders to text, text to folders",
		heading: "Turn folders into text, and text back into folders.",
		lead: "Open a folder to document its structure, or paste one from a README, the tree command or a chat answer and create it for real. Everything runs in your browser: no upload, no account.",
		features: [
			["Paste anything", "Box-drawing trees of any width, Windows tree output, path lists, Markdown, YAML, JSON, even a whole chat answer: comments and prose are ignored."],
			["Convert freely", "Switch formats and your edits come along, so the editor doubles as a converter between seven formats."],
			["Safe to build", "Existing files are never overwritten and nothing lands outside the folder you choose. Browsers that cannot write folders get a zip."],
		],
		more: "Also on your desktop and in your terminal",
		desktop: "The desktop app works the same, with direct access to your folders.",
		cli: "The CLI runs the same engine in scripts and CI:",
		source: "Source code on GitHub",
	},
	fr: {
		title: "Foltree — des dossiers au texte, du texte aux dossiers",
		heading: "Transformez des dossiers en texte, et du texte en dossiers.",
		lead: "Ouvrez un dossier pour documenter sa structure, ou collez-en une depuis un README, la commande tree ou une réponse de chat pour la créer pour de vrai. Tout se passe dans votre navigateur : aucun envoi, aucun compte.",
		features: [
			["Collez n’importe quoi", "Arborescences de toute largeur, sortie de tree sous Windows, listes de chemins, Markdown, YAML, JSON, et même une réponse de chat entière : commentaires et texte sont ignorés."],
			["Convertissez librement", "Changez de format et vos modifications suivent : l’éditeur sert aussi de convertisseur entre sept formats."],
			["Création sans risque", "Les fichiers existants ne sont jamais écrasés et rien n’atterrit hors du dossier choisi. Les navigateurs qui ne peuvent pas écrire de dossiers obtiennent un zip."],
		],
		more: "Aussi sur votre bureau et dans votre terminal",
		desktop: "L’application de bureau fonctionne pareil, avec un accès direct à vos dossiers.",
		cli: "La CLI utilise le même moteur dans vos scripts et votre CI :",
		source: "Code source sur GitHub",
	},
	es: {
		title: "Foltree — de carpetas a texto, de texto a carpetas",
		heading: "Convierte carpetas en texto, y texto en carpetas.",
		lead: "Abre una carpeta para documentar su estructura, o pega una desde un README, el comando tree o una respuesta de chat y créala de verdad. Todo ocurre en tu navegador: sin subidas ni cuentas.",
		features: [
			["Pega lo que sea", "Árboles de cualquier ancho, la salida de tree en Windows, listas de rutas, Markdown, YAML, JSON e incluso una respuesta de chat completa: se ignoran comentarios y texto."],
			["Convierte libremente", "Cambia de formato y tus cambios se conservan: el editor sirve también de conversor entre siete formatos."],
			["Creación segura", "Nunca se sobrescriben archivos existentes y nada sale de la carpeta elegida. Los navegadores que no pueden escribir carpetas obtienen un zip."],
		],
		more: "También en tu escritorio y en tu terminal",
		desktop: "La aplicación de escritorio funciona igual, con acceso directo a tus carpetas.",
		cli: "La CLI usa el mismo motor en scripts y CI:",
		source: "Código fuente en GitHub",
	},
	ja: {
		title: "Foltree — フォルダをテキストに、テキストをフォルダに",
		heading: "フォルダをテキストに、テキストをフォルダに。",
		lead: "フォルダを開いて構成を記録したり、README や tree コマンド、チャットの回答から構成を貼り付けて実際に作成したりできます。すべてブラウザ内で動作し、アップロードもアカウントも不要です。",
		features: [
			["何でも貼り付け", "あらゆる幅のツリー、Windows の tree 出力、パス一覧、Markdown、YAML、JSON、チャットの回答全体まで。コメントや文章は無視されます。"],
			["自由に変換", "形式を切り替えても編集内容は保たれるので、7 つの形式の変換ツールとしても使えます。"],
			["安全に作成", "既存のファイルは上書きされず、選んだフォルダの外には何も作られません。フォルダを書き込めないブラウザでは zip を保存できます。"],
		],
		more: "デスクトップとターミナルでも",
		desktop: "デスクトップアプリも同じように動作し、フォルダに直接アクセスできます。",
		cli: "CLI は同じエンジンをスクリプトや CI で使えます:",
		source: "GitHub のソースコード",
	},
};

export function HomePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];

	return (
		<MainLayout title={copy.title}>
			<section class="mx-auto w-full max-w-7xl px-4 pb-6 pt-10 sm:px-6">
				<h1 class="text-3xl font-extrabold leading-tight sm:text-4xl">{copy.heading}</h1>
				<p class="mt-3 max-w-3xl text-lg text-muted-foreground">{copy.lead}</p>
			</section>

			<section class="mx-auto w-full max-w-7xl px-4 sm:px-6">
				<div class="h-[900px] md:h-[min(78vh,720px)] md:min-h-[560px] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] shadow-sm">
					<WebWorkbench lang={lang} fallback={<div class="h-full animate-pulse bg-[var(--surface)]" />} />
				</div>
			</section>

			<section class="mx-auto grid w-full max-w-7xl gap-6 px-4 py-12 sm:grid-cols-3 sm:px-6">
				<For each={copy.features}>
					{([title, body]) => (
						<div>
							<h2 class="mb-2 text-lg font-semibold">{title}</h2>
							<p class="text-muted-foreground">{body}</p>
						</div>
					)}
				</For>
			</section>

			<section class="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6">
				<div class="rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-6">
					<h2 class="mb-3 text-xl font-semibold">{copy.more}</h2>
					<p class="mb-4 text-muted-foreground">{copy.desktop}</p>
					<p class="mb-2 text-muted-foreground">{copy.cli}</p>
					<pre class="mb-4 overflow-x-auto rounded-[var(--radius-md)] bg-[var(--surface-sunken)] p-3 font-mono text-sm">
						{"foltree scan . -f md > STRUCTURE.md\npbpaste | foltree build -o ./new-project"}
					</pre>
					<a class="inline-flex items-center gap-2 font-medium text-primary hover:underline" href={REPO} target="_blank" rel="noopener noreferrer">
						<Icon name="github" class="h-5 w-5" />
						{copy.source}
					</a>
				</div>
			</section>
		</MainLayout>
	);
}

export default HomePage;
