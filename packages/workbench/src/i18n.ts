import type { Format } from "core";

export type Lang = "en" | "fr" | "es" | "ja";

interface Plurals {
  folders(n: number): string;
  files(n: number): string;
}

const en = {
  open: "Open folder…",
  rescan: "Rescan",
  format: "Format",
  options: "Scan options",
  depth: "Max depth",
  depthAll: "All",
  sizes: "Show sizes & counts",
  gitignore: "Respect .gitignore",
  symlinks: "Follow symlinks",
  patterns: "Ignore patterns",
  patternsHint: "One per line, gitignore syntax",
  resetPatterns: "Reset",
  optionsNote: "Changes apply as you make them.",
  editorLabel: "Folder structure",
  placeholder:
    "Paste a folder structure here, then press Create folders.\n" +
    "It can come from a README, the `tree` command, a list of paths,\n" +
    "or a whole chat answer: comments and prose are ignored.\n\n" +
    "Or open a folder to turn it into text.\n\n" +
    "example/\n├── src/\n│   └── main.py       # comments like this are fine\n├── assets/\n└── README.md",
  copy: "Copy",
  copyReadme: "Copy for README",
  save: "Save as…",
  clear: "Clear",
  create: "Create folders…",
  undo: "Undo",
  ready: "Paste a structure, or open a folder to turn it into text.",
  lastFolder: "Last folder: {label}. Press Rescan to scan it again.",
  scanning: "Scanning {label}…",
  scanned: "{label}: {counts}{size} · scanned in {seconds}s",
  scanFailed: "Could not scan {label}: {error}",
  optionsChanged: "Options changed. Rescan to apply them; that replaces your edits.",
  notConverted: "Left the text as it is; it could not be converted: {error}",
  nothingToCopy: "Nothing to copy.",
  copied: "Copied {lines} lines to the clipboard.",
  copiedBlock: "Copied {lines} lines as a code block.",
  copiedList: "Copied {lines} lines as a Markdown list.",
  copyFailed: "Could not copy: {error}",
  nothingToSave: "Nothing to save.",
  saved: "Saved to {where}.",
  saveFailed: "Could not save the file: {error}",
  cleared: "Editor cleared.",
  patternsReset: "Ignore patterns reset to defaults.",
  nothingToCreate: "Nothing to create. Paste a structure or open a folder first.",
  cannotRead: "Could not read the structure: {error}",
  created: "Created {count} entries in {where}",
  createdReadme: ", plus README.md",
  keptFiles: "; kept {count} existing files",
  zipSaved: "Saved {name} with {count} entries.",
  readsAs: "Reads as {format}: {counts}",
  notYet: "Not a structure yet",
  drop: "Drop a folder to scan it",
  dialogTitle: "Create {counts}",
  dialogIn: "In",
  dialogChoose: "Choose folder…",
  dialogNoDestination: "Choose where to create the structure.",
  dialogNoWrite: "This browser cannot write folders directly. Download a zip and extract it where you want the structure.",
  dialogExistsTop: "“{name}” already exists there; missing folders and files are added to it.",
  dialogNewTop: "A new folder “{name}” is created inside it.",
  dialogFragment: "There is no single top folder, so the entries go straight into this folder.",
  dialogExisting: "{count} existing files will be left untouched.",
  dialogReadme: "Also write a README.md showing the structure",
  dialogOpen: "Open the folder when done",
  dialogCancel: "Cancel",
  dialogCreate: "Create",
  dialogZip: "Download .zip",
  dialogFailed: "Could not create the structure: {error}",
  formats: {
    tree: "Tree",
    ascii: "ASCII tree",
    indented: "Indented",
    markdown: "Markdown",
    json: "JSON",
    yaml: "YAML",
    paths: "Path list",
  } as Record<Format, string>,
};

export type Dictionary = typeof en;

const fr: Dictionary = {
  open: "Ouvrir un dossier…",
  rescan: "Relancer",
  format: "Format",
  options: "Options d’analyse",
  depth: "Profondeur max.",
  depthAll: "Tout",
  sizes: "Tailles et nombres de fichiers",
  gitignore: "Respecter le .gitignore",
  symlinks: "Suivre les liens symboliques",
  patterns: "Motifs à ignorer",
  patternsHint: "Un par ligne, syntaxe gitignore",
  resetPatterns: "Réinitialiser",
  optionsNote: "Les changements s’appliquent aussitôt.",
  editorLabel: "Structure de dossiers",
  placeholder:
    "Collez une structure de dossiers ici, puis cliquez sur Créer les dossiers.\n" +
    "Elle peut venir d’un README, de la commande `tree`, d’une liste de chemins\n" +
    "ou d’une réponse de chat entière : commentaires et texte sont ignorés.\n\n" +
    "Ou ouvrez un dossier pour le transformer en texte.\n\n" +
    "exemple/\n├── src/\n│   └── main.py       # ce genre de commentaire passe\n├── assets/\n└── README.md",
  copy: "Copier",
  copyReadme: "Copier pour un README",
  save: "Enregistrer sous…",
  clear: "Effacer",
  create: "Créer les dossiers…",
  undo: "Annuler",
  ready: "Collez une structure, ou ouvrez un dossier pour le transformer en texte.",
  lastFolder: "Dernier dossier : {label}. Cliquez sur Relancer pour l’analyser à nouveau.",
  scanning: "Analyse de {label}…",
  scanned: "{label} : {counts}{size} · analysé en {seconds} s",
  scanFailed: "Impossible d’analyser {label} : {error}",
  optionsChanged: "Options modifiées. Relancez pour les appliquer ; vos modifications seront remplacées.",
  notConverted: "Texte laissé tel quel ; impossible de le convertir : {error}",
  nothingToCopy: "Rien à copier.",
  copied: "{lines} lignes copiées.",
  copiedBlock: "{lines} lignes copiées dans un bloc de code.",
  copiedList: "{lines} lignes copiées en liste Markdown.",
  copyFailed: "Copie impossible : {error}",
  nothingToSave: "Rien à enregistrer.",
  saved: "Enregistré dans {where}.",
  saveFailed: "Impossible d’enregistrer le fichier : {error}",
  cleared: "Éditeur effacé.",
  patternsReset: "Motifs à ignorer réinitialisés.",
  nothingToCreate: "Rien à créer. Collez une structure ou ouvrez d’abord un dossier.",
  cannotRead: "Impossible de lire la structure : {error}",
  created: "{count} éléments créés dans {where}",
  createdReadme: ", plus un README.md",
  keptFiles: " ; {count} fichiers existants conservés",
  zipSaved: "{name} enregistré avec {count} éléments.",
  readsAs: "Lu comme {format} : {counts}",
  notYet: "Pas encore une structure",
  drop: "Déposez un dossier pour l’analyser",
  dialogTitle: "Créer {counts}",
  dialogIn: "Dans",
  dialogChoose: "Choisir un dossier…",
  dialogNoDestination: "Choisissez où créer la structure.",
  dialogNoWrite: "Ce navigateur ne peut pas écrire de dossiers directement. Téléchargez un zip et décompressez-le à l’endroit voulu.",
  dialogExistsTop: "« {name} » existe déjà ici ; les dossiers et fichiers manquants y seront ajoutés.",
  dialogNewTop: "Un nouveau dossier « {name} » sera créé à l’intérieur.",
  dialogFragment: "Il n’y a pas de dossier racine unique : les éléments iront directement dans ce dossier.",
  dialogExisting: "{count} fichiers existants ne seront pas modifiés.",
  dialogReadme: "Écrire aussi un README.md montrant la structure",
  dialogOpen: "Ouvrir le dossier à la fin",
  dialogCancel: "Annuler",
  dialogCreate: "Créer",
  dialogZip: "Télécharger le .zip",
  dialogFailed: "Impossible de créer la structure : {error}",
  formats: {
    tree: "Arborescence",
    ascii: "Arborescence ASCII",
    indented: "Indenté",
    markdown: "Markdown",
    json: "JSON",
    yaml: "YAML",
    paths: "Liste de chemins",
  },
};

const es: Dictionary = {
  open: "Abrir carpeta…",
  rescan: "Volver a analizar",
  format: "Formato",
  options: "Opciones de análisis",
  depth: "Profundidad máx.",
  depthAll: "Todo",
  sizes: "Mostrar tamaños y recuentos",
  gitignore: "Respetar .gitignore",
  symlinks: "Seguir enlaces simbólicos",
  patterns: "Patrones a ignorar",
  patternsHint: "Uno por línea, sintaxis gitignore",
  resetPatterns: "Restablecer",
  optionsNote: "Los cambios se aplican al instante.",
  editorLabel: "Estructura de carpetas",
  placeholder:
    "Pega aquí una estructura de carpetas y pulsa Crear carpetas.\n" +
    "Puede venir de un README, del comando `tree`, de una lista de rutas\n" +
    "o de una respuesta de chat completa: se ignoran comentarios y texto.\n\n" +
    "O abre una carpeta para convertirla en texto.\n\n" +
    "ejemplo/\n├── src/\n│   └── main.py       # comentarios así no molestan\n├── assets/\n└── README.md",
  copy: "Copiar",
  copyReadme: "Copiar para README",
  save: "Guardar como…",
  clear: "Borrar",
  create: "Crear carpetas…",
  undo: "Deshacer",
  ready: "Pega una estructura o abre una carpeta para convertirla en texto.",
  lastFolder: "Última carpeta: {label}. Pulsa Volver a analizar para analizarla de nuevo.",
  scanning: "Analizando {label}…",
  scanned: "{label}: {counts}{size} · analizado en {seconds} s",
  scanFailed: "No se pudo analizar {label}: {error}",
  optionsChanged: "Opciones cambiadas. Vuelve a analizar para aplicarlas; eso reemplaza tus cambios.",
  notConverted: "El texto se dejó como estaba; no se pudo convertir: {error}",
  nothingToCopy: "Nada que copiar.",
  copied: "{lines} líneas copiadas.",
  copiedBlock: "{lines} líneas copiadas como bloque de código.",
  copiedList: "{lines} líneas copiadas como lista Markdown.",
  copyFailed: "No se pudo copiar: {error}",
  nothingToSave: "Nada que guardar.",
  saved: "Guardado en {where}.",
  saveFailed: "No se pudo guardar el archivo: {error}",
  cleared: "Editor borrado.",
  patternsReset: "Patrones restablecidos.",
  nothingToCreate: "Nada que crear. Pega una estructura o abre primero una carpeta.",
  cannotRead: "No se pudo leer la estructura: {error}",
  created: "{count} elementos creados en {where}",
  createdReadme: ", más README.md",
  keptFiles: "; se conservaron {count} archivos existentes",
  zipSaved: "{name} guardado con {count} elementos.",
  readsAs: "Se lee como {format}: {counts}",
  notYet: "Todavía no es una estructura",
  drop: "Suelta una carpeta para analizarla",
  dialogTitle: "Crear {counts}",
  dialogIn: "En",
  dialogChoose: "Elegir carpeta…",
  dialogNoDestination: "Elige dónde crear la estructura.",
  dialogNoWrite: "Este navegador no puede escribir carpetas directamente. Descarga un zip y descomprímelo donde quieras la estructura.",
  dialogExistsTop: "«{name}» ya existe ahí; se le añadirán las carpetas y archivos que falten.",
  dialogNewTop: "Se creará dentro una carpeta nueva «{name}».",
  dialogFragment: "No hay una carpeta raíz única, así que los elementos irán directamente a esta carpeta.",
  dialogExisting: "{count} archivos existentes no se modificarán.",
  dialogReadme: "Escribir también un README.md con la estructura",
  dialogOpen: "Abrir la carpeta al terminar",
  dialogCancel: "Cancelar",
  dialogCreate: "Crear",
  dialogZip: "Descargar .zip",
  dialogFailed: "No se pudo crear la estructura: {error}",
  formats: {
    tree: "Árbol",
    ascii: "Árbol ASCII",
    indented: "Sangrado",
    markdown: "Markdown",
    json: "JSON",
    yaml: "YAML",
    paths: "Lista de rutas",
  },
};

const ja: Dictionary = {
  open: "フォルダを開く…",
  rescan: "再スキャン",
  format: "形式",
  options: "スキャン設定",
  depth: "最大深さ",
  depthAll: "すべて",
  sizes: "サイズと件数を表示",
  gitignore: ".gitignore に従う",
  symlinks: "シンボリックリンクをたどる",
  patterns: "除外パターン",
  patternsHint: "1 行に 1 つ、gitignore 形式",
  resetPatterns: "リセット",
  optionsNote: "変更はすぐに反映されます。",
  editorLabel: "フォルダ構成",
  placeholder:
    "ここにフォルダ構成を貼り付けて「フォルダを作成」を押します。\n" +
    "README、`tree` コマンド、パスの一覧、チャットの回答全体など、\n" +
    "どこから貼っても大丈夫です。コメントや文章は無視されます。\n\n" +
    "フォルダを開いてテキストにすることもできます。\n\n" +
    "example/\n├── src/\n│   └── main.py       # このようなコメントも OK\n├── assets/\n└── README.md",
  copy: "コピー",
  copyReadme: "README 用にコピー",
  save: "名前を付けて保存…",
  clear: "クリア",
  create: "フォルダを作成…",
  undo: "元に戻す",
  ready: "構成を貼り付けるか、フォルダを開いてテキストにします。",
  lastFolder: "前回のフォルダ: {label}。「再スキャン」で再度スキャンします。",
  scanning: "{label} をスキャン中…",
  scanned: "{label}: {counts}{size} · {seconds} 秒でスキャン",
  scanFailed: "{label} をスキャンできませんでした: {error}",
  optionsChanged: "設定が変わりました。再スキャンで反映されますが、編集内容は置き換わります。",
  notConverted: "変換できなかったため、テキストはそのままです: {error}",
  nothingToCopy: "コピーするものがありません。",
  copied: "{lines} 行をコピーしました。",
  copiedBlock: "{lines} 行をコードブロックとしてコピーしました。",
  copiedList: "{lines} 行を Markdown リストとしてコピーしました。",
  copyFailed: "コピーできませんでした: {error}",
  nothingToSave: "保存するものがありません。",
  saved: "{where} に保存しました。",
  saveFailed: "ファイルを保存できませんでした: {error}",
  cleared: "エディタをクリアしました。",
  patternsReset: "除外パターンを既定に戻しました。",
  nothingToCreate: "作成するものがありません。構成を貼り付けるか、フォルダを開いてください。",
  cannotRead: "構成を読み取れませんでした: {error}",
  created: "{where} に {count} 件を作成しました",
  createdReadme: "(README.md も作成)",
  keptFiles: "、既存の {count} ファイルはそのままです",
  zipSaved: "{name} を保存しました ({count} 件)。",
  readsAs: "{format} として読み取り: {counts}",
  notYet: "まだ構成として読み取れません",
  drop: "フォルダをドロップしてスキャン",
  dialogTitle: "{counts} を作成",
  dialogIn: "作成先",
  dialogChoose: "フォルダを選択…",
  dialogNoDestination: "構成を作成する場所を選んでください。",
  dialogNoWrite: "このブラウザはフォルダを直接書き込めません。zip をダウンロードして、好きな場所に展開してください。",
  dialogExistsTop: "「{name}」はすでにあります。足りないフォルダとファイルを追加します。",
  dialogNewTop: "その中に新しいフォルダ「{name}」を作成します。",
  dialogFragment: "最上位のフォルダが 1 つではないため、このフォルダに直接作成します。",
  dialogExisting: "既存の {count} ファイルは変更しません。",
  dialogReadme: "構成を示す README.md も作成する",
  dialogOpen: "完了したらフォルダを開く",
  dialogCancel: "キャンセル",
  dialogCreate: "作成",
  dialogZip: ".zip をダウンロード",
  dialogFailed: "構成を作成できませんでした: {error}",
  formats: {
    tree: "ツリー",
    ascii: "ASCII ツリー",
    indented: "インデント",
    markdown: "Markdown",
    json: "JSON",
    yaml: "YAML",
    paths: "パス一覧",
  },
};

const PLURALS: Record<Lang, Plurals> = {
  en: {
    folders: (n) => `${n} folder${n === 1 ? "" : "s"}`,
    files: (n) => `${n} file${n === 1 ? "" : "s"}`,
  },
  fr: {
    folders: (n) => `${n} dossier${n > 1 ? "s" : ""}`,
    files: (n) => `${n} fichier${n > 1 ? "s" : ""}`,
  },
  es: {
    folders: (n) => `${n} carpeta${n === 1 ? "" : "s"}`,
    files: (n) => `${n} archivo${n === 1 ? "" : "s"}`,
  },
  ja: {
    folders: (n) => `${n} 個のフォルダ`,
    files: (n) => `${n} 個のファイル`,
  },
};

const AND: Record<Lang, string> = { en: " and ", fr: " et ", es: " y ", ja: "と" };

const DICTIONARIES: Record<Lang, Dictionary> = { en, fr, es, ja };

type TextKey = Exclude<keyof Dictionary, "formats">;

export interface Translator {
  (key: TextKey, params?: Record<string, string | number>): string;
  format(format: Format): string;
  /** "3 folders, 7 files" */
  counts(folders: number, files: number): string;
  /** "3 folders and 7 files" */
  countsAnd(folders: number, files: number): string;
}

export function translator(lang: string): Translator {
  const code: Lang = lang in DICTIONARIES ? (lang as Lang) : "en";
  const dict = DICTIONARIES[code];
  const plural = PLURALS[code];
  const t = ((key, params = {}) =>
    dict[key].replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match))) as Translator;
  t.format = (format) => dict.formats[format] ?? format;
  t.counts = (folders, files) => `${plural.folders(folders)}${code === "ja" ? "、" : ", "}${plural.files(files)}`;
  t.countsAnd = (folders, files) => `${plural.folders(folders)}${AND[code]}${plural.files(files)}`;
  return t;
}
