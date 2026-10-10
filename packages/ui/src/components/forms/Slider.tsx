import { mergeProps, splitProps, createSignal, Show, type JSX } from "solid-js";

export interface SliderProps extends Omit<JSX.InputHTMLAttributes<HTMLInputElement>, "onChange" | "value" | "min" | "max" | "step" | "style"> {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. @default 50 */
  defaultValue?: number;
  /** @default 0 */
  min?: number;
  /** @default 100 */
  max?: number;
  /** @default 1 */
  step?: number;
  label?: JSX.Element;
  /** Show the current value (mono, tabular) at the top-right. */
  showValue?: boolean;
  /** Format the displayed value, e.g. (v) => `${v}%`. */
  formatValue?: (value: number) => JSX.Element;
  /** Fires with the new numeric value. */
  onChange?: (value: number) => void;
  style?: JSX.CSSProperties | string;
}

/** Range slider with a themed track fill and thumb. */
export function Slider(props: SliderProps) {
  const merged = mergeProps({ defaultValue: 50, min: 0, max: 100, step: 1, disabled: false, showValue: false }, props);
  const [local, rest] = splitProps(merged, [
    "value", "defaultValue", "min", "max", "step", "disabled", "label", "showValue", "formatValue", "onChange", "style",
  ]);

  const [internal, setInternal] = createSignal(local.defaultValue);
  const val = () => (local.value !== undefined ? local.value : internal());
  const pct = () => ((val() - local.min) / (local.max - local.min)) * 100;
  const set = (v: number) => { if (local.value === undefined) setInternal(v); local.onChange?.(v); };
  const display = () => (local.formatValue ? local.formatValue(val()) : val());

  return (
    <div style={{ display: "flex", "flex-direction": "column", gap: "8px", width: "100%", ...(local.style as JSX.CSSProperties) }}>
      <Show when={local.label || local.showValue}>
        <div style={{ display: "flex", "justify-content": "space-between", "align-items": "baseline", gap: "12px" }}>
          <Show when={local.label}><span style={{ "font-size": "var(--text-label-size)", "font-weight": "var(--font-weight-medium)", color: "var(--text)" }}>{local.label}</span></Show>
          <Show when={local.showValue}><span style={{ "font-size": "var(--text-sm)", "font-family": "var(--font-mono)", color: "var(--text-muted)", "font-variant-numeric": "tabular-nums" }}>{display()}</span></Show>
        </div>
      </Show>
      <input
        type="range"
        class="gx-slider"
        min={local.min}
        max={local.max}
        step={local.step}
        value={val()}
        disabled={local.disabled}
        onInput={(e) => set(Number(e.currentTarget.value))}
        aria-label={typeof local.label === "string" ? local.label : undefined}
        style={{
          width: "100%", height: "18px", margin: "0", cursor: local.disabled ? "not-allowed" : "pointer",
          appearance: "none", "-webkit-appearance": "none", background: "transparent",
          opacity: local.disabled ? "0.5" : "1",
          "--gx-slider-pct": pct() + "%",
        }}
        {...rest}
      />
      <style>{`
        .gx-slider { --gx-slider-fill: var(--accent); }
        .gx-slider::-webkit-slider-runnable-track {
          height: 4px; border-radius: var(--radius-full);
          background: linear-gradient(to right, var(--gx-slider-fill) 0 var(--gx-slider-pct), var(--surface-sunken) var(--gx-slider-pct) 100%);
        }
        .gx-slider::-moz-range-track { height: 4px; border-radius: var(--radius-full); background: var(--surface-sunken); }
        .gx-slider::-moz-range-progress { height: 4px; border-radius: var(--radius-full); background: var(--gx-slider-fill); }
        .gx-slider::-webkit-slider-thumb {
          appearance: none; -webkit-appearance: none; margin-top: -6px;
          width: 16px; height: 16px; border-radius: var(--radius-full);
          background: var(--surface); border: 2px solid var(--gx-slider-fill);
          box-shadow: var(--shadow-sm); transition: transform var(--duration-fast) var(--ease-standard);
        }
        .gx-slider::-moz-range-thumb {
          width: 16px; height: 16px; border-radius: var(--radius-full);
          background: var(--surface); border: 2px solid var(--gx-slider-fill); box-shadow: var(--shadow-sm);
        }
        .gx-slider:hover:not(:disabled)::-webkit-slider-thumb { transform: scale(1.12); }
        .gx-slider:active:not(:disabled)::-webkit-slider-thumb { transform: scale(0.96); }
        .gx-slider:focus-visible { outline: none; }
        .gx-slider:focus-visible::-webkit-slider-thumb { box-shadow: var(--ring-focus); }
        .gx-slider:focus-visible::-moz-range-thumb { box-shadow: var(--ring-focus); }
      `}</style>
    </div>
  );
}
