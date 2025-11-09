import { Component, For, createMemo, createSignal, createEffect } from "solid-js";
import { Icon } from "../atoms/Icon";

export type LanguageOption = {
  code: string;
  label?: string;
  flagIcon: string;
};

export type LanguageSwitcherProps = {
  value?: string | (() => string);
  options?: LanguageOption[];
  onChange?: (locale: string) => void;
  dropdown?: string;
  class?: string;
};

export const LanguageSwitcher: Component<LanguageSwitcherProps> = (props) => {
  const options = props.options ?? [
    { code: "en", label: "English", flagIcon: "flag_en" },
    { code: "fr", label: "Français", flagIcon: "flag_fr" },
    { code: "es", label: "Español", flagIcon: "flag_es" },
    { code: "ja", label: "日本語", flagIcon: "flag_ja" },
  ];

  const [selectedLocal, setSelectedLocal] = createSignal<string>(
    (() => {
      const v = typeof props.value === "function" ? (props.value as any)() : props.value;
      return v ?? options[0].code;
    })()
  );

  createEffect(() => {
    const v = typeof props.value === "function" ? (props.value as any)() : props.value;
    const resolved = v ?? options[0].code;
    setSelectedLocal(resolved);
  });

  const selected = createMemo(() => selectedLocal());
  const currentLabel = createMemo(() => options.find((o) => o.code === selected())?.label ?? selected());
  const currentFlagIcon = createMemo(() => options.find((o) => o.code === selected())?.flagIcon ?? options[0].flagIcon);

  const [showFlag, setShowFlag] = createSignal(true);
  createEffect(() => {
    const flag = currentFlagIcon();
    setShowFlag(false);
    setTimeout(() => setShowFlag(true), 0);
  });

  const dropdownClasses = props.dropdown ?? "dropdown-right dropdown-end";

  return (
    <div class={`dropdown ${dropdownClasses} ${props.class ?? ""}`}>
      <button
        tabindex={0}
        role="button"
        aria-haspopup="menu"
        aria-label={`Language: ${currentLabel()}`}
        class="btn btn-ghost text-xs px-2 py-1 sm:px-3 sm:py-2 flex items-center gap-2"
  onClick={() => {}}
      >
  {showFlag() && <Icon name={currentFlagIcon()} class="w-5 h-5 sm:w-6 sm:h-6" />}
        <span class="hidden lg:inline">{currentLabel()}</span>
      </button>

      <ul tabindex={0} class="menu dropdown-content bg-base-100 rounded-box z-5 w-36 p-1 sm:w-52 sm:p-2 shadow text-xs">
        <For each={options.filter(o => o.code !== selected())}>{(opt) => (
          <li>
            <button
              type="button"
              class="flex items-center gap-2 w-full text-left"
              onClick={() => {
                props.onChange && props.onChange(opt.code);
                (document.activeElement as HTMLElement | null)?.blur?.();
              }}
            >
              <Icon name={opt.flagIcon} class="w-5 h-5 sm:w-6 sm:h-6" />
              <span>{opt.label ?? opt.code}</span>
            </button>
          </li>
        )}</For>
      </ul>
    </div>
  );
};

export default LanguageSwitcher;
