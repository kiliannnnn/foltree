# Galaxy — SolidJS components

A 1:1 SolidJS port of the Galaxy React reference components. **These are source for your production app** — they are *not* loaded by this project's preview/Design-System tab (that runtime renders the React versions under `components/`). The two trees share the exact same prop contracts and the exact same token usage, so they stay visually identical.

> **Why the folder is `_solid/` (underscore):** the design-system compiler scans every `.jsx`/`.tsx` in the project and treats each exported PascalCase component as part of the bundle. The leading underscore keeps this Solid tree out of that scan, so it doesn't collide with the React components of the same name. It's ordinary source — copy it into your app or import it directly.

> Styling, theming, tokens: unchanged. Solid consumes `styles.css` and the `tokens/` layer with zero changes — same CSS variables, same three themes (`data-theme`). Nothing in this folder redefines a color, radius, or shadow.

## Setup

```bash
npm i solid-js
# Vite: npm i -D vite-plugin-solid   (JSX transform: preset "solid")
```

Import the global stylesheet once at your app root, then use components:

```tsx
import "../styles.css";            // Galaxy tokens + theme scopes
import { Button } from "./_solid/forms/Button";

<Button variant="primary" onClick={save}>Save changes</Button>
```

A barrel export is provided: `import { Button, Card, Dialog } from "./_solid";`

## Port conventions (how this differs from the React source)

These are mechanical, framework-required differences — the API surface (prop names, defaults, behavior) is identical.

| Concern | React reference | Solid port |
|---|---|---|
| Props | destructured with defaults | **never destructured** — `mergeProps` for defaults, `splitProps` to separate passthrough `rest` (preserves reactivity) |
| Local state | `useState` | `createSignal` |
| Effects | `useEffect` | `createEffect` / `onMount` + `onCleanup` |
| Conditionals / lists | `&&`, `.map()` | `<Show>` / `<For>` |
| Class attribute | `className` | `class` |
| Stable ids | `useId()` | `createUniqueId()` |
| Inline `style` keys | camelCase (`backgroundColor`) | **kebab-case** (`background-color`) — Solid sets styles via `setProperty`. Values are byte-for-byte the same. |
| Numeric px values | auto-suffixed by React (`width: 36`) | written explicitly (`width: "36px"`) — Solid does not auto-append units |
| SVG attributes | camelCase (`strokeWidth`) | kebab-case (`stroke-width`, `stroke-linecap`, …) |
| Text input events | `onChange` (fires per keystroke in React) | `onInput` (Solid's `onChange` fires on blur) |
| `for` attribute | `htmlFor` | `for` |

### Trigger components (Tooltip, Dropdown, Popover)
The React versions use `cloneElement` to stamp ARIA attributes onto the child trigger. Solid has no `cloneElement`, so these wrap the trigger in an `inline-flex` span and attach handlers/ARIA there. Same behavior, one extra wrapper element.

### Controlled vs uncontrolled
Components that hold state (Tabs, Accordion, Switch, Combobox, …) accept the same `value`/`defaultValue`/`onChange` (or `checked`/`defaultChecked`) props as the React versions. Internally they use signals; uncontrolled mode is driven by an internal signal, controlled mode reads the prop directly.

## Layout

```
_solid/
  forms/        Button IconButton Input Textarea Select Checkbox Radio Switch Slider Combobox ChipInput
  display/      Card (+ CardHeader) Badge Tag Avatar Table Stat Accordion
  feedback/     Alert Toast Tooltip Spinner Skeleton EmptyState Progress Banner
  navigation/   Tabs Dropdown Dialog Drawer Breadcrumbs Pagination Stepper Menubar
  overlay/      Popover CommandPalette DatePicker
  index.ts      barrel re-export of everything
```
