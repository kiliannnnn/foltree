import { Component, createMemo } from "solid-js";
import { Button, Dropdown, Icon } from "@galaxy/ui";

export type LanguageOption = {
  code: string;
  label: string;
  flagIcon: string;
};

export type LanguageSwitcherProps = {
  value?: string | (() => string);
  options?: LanguageOption[];
  onChange?: (locale: string) => void;
  class?: string;
};

const DEFAULT_OPTIONS: LanguageOption[] = [
  { code: "en", label: "English", flagIcon: "flag_en" },
  { code: "fr", label: "Francais", flagIcon: "flag_fr" },
  { code: "es", label: "Espanol", flagIcon: "flag_es" },
  { code: "ja", label: "Japanese", flagIcon: "flag_ja" },
];

export const LanguageSwitcher: Component<LanguageSwitcherProps> = (props) => {
  const options = () => props.options ?? DEFAULT_OPTIONS;
  const selected = createMemo(() => {
    const value = typeof props.value === "function" ? props.value() : props.value;
    return options().find((option) => option.code === value) ?? options()[0];
  });

  return (
    <Dropdown
      align="end"
      width={180}
      trigger={
        <Button
          variant="ghost"
          size="sm"
          class={props.class}
          iconLeft={<Icon name={selected().flagIcon} class="h-5 w-5" ariaHidden />}
        >
          <span class="hidden lg:inline">{selected().label}</span>
        </Button>
      }
      items={options()
        .filter((option) => option.code !== selected().code)
        .map((option) => ({
          label: (
            <span class="flex items-center gap-2">
              <Icon name={option.flagIcon} class="h-5 w-5" ariaHidden />
              <span>{option.label}</span>
            </span>
          ),
          onClick: () => props.onChange?.(option.code),
        }))}
    />
  );
};

export default LanguageSwitcher;
