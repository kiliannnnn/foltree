import { For, Show, createMemo } from "solid-js";

/** Above this, the text is shown plain: colouring every line would lag typing. */
const HIGHLIGHT_LIMIT = 4000;

export interface StructureEditorProps {
  value: string;
  label: string;
  placeholder: string;
  /** Changing it replays the fade, e.g. after switching format. */
  version: string;
  ref?(element: HTMLTextAreaElement): void;
  onInput(value: string): void;
}

/** Split a line into its drawing (guides, bullets, parent path) and the name. */
export function splitGuide(line: string): [string, string] {
  let guide = /^(?:[\s│┃├└─╠╚═|`+\\]|[-*]\s)*/.exec(line)![0];
  const rest = line.slice(guide.length);
  const slash = rest.replace(/\/\s*$/, "").lastIndexOf("/");
  if (slash !== -1 && !/\s/.test(rest.slice(0, slash))) guide = line.slice(0, guide.length + slash + 1);
  return [guide, line.slice(guide.length)];
}

/** A textarea drawn over a coloured copy of its own text, with line numbers. */
export function StructureEditor(props: StructureEditorProps) {
  const lines = createMemo(() => (props.value ? props.value.split("\n") : []));
  const highlight = () => lines().length > 0 && lines().length <= HIGHLIGHT_LIMIT;
  let code: HTMLPreElement | undefined;
  let numbers: HTMLPreElement | undefined;

  const follow = (event: Event & { currentTarget: HTMLTextAreaElement }) => {
    const { scrollLeft, scrollTop } = event.currentTarget;
    if (code) code.style.transform = `translate(${-scrollLeft}px, ${-scrollTop}px)`;
    if (numbers) numbers.style.transform = `translateY(${-scrollTop}px)`;
  };

  return (
    <div class="ft-editor" data-highlight={highlight() ? "" : undefined}>
      <Show when={highlight()}>
        <Show when={props.version} keyed>
          <pre class="ft-fade" aria-hidden="true" ref={code}>
            <For each={lines()}>
              {(line) => {
                const [guide, name] = splitGuide(line);
                return (
                  <>
                    <span class="ft-guide">{guide}</span>
                    <span classList={{ "ft-dir": name.trimEnd().endsWith("/") }}>{name}</span>
                    {"\n"}
                  </>
                );
              }}
            </For>
          </pre>
        </Show>
        <div class="ft-numbers" aria-hidden="true">
          <pre ref={numbers}>{lines().map((_, index) => index + 1).join("\n")}</pre>
        </div>
      </Show>
      <textarea
        ref={props.ref}
        aria-label={props.label}
        wrap="off"
        spellcheck={false}
        autocapitalize="off"
        autocomplete="off"
        placeholder={props.placeholder}
        value={props.value}
        onScroll={follow}
        onInput={(event) => props.onInput(event.currentTarget.value)}
      />
    </div>
  );
}
