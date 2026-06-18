// Vite-native replacement for astro-icon's <Icon name="..." /> component.
// Eagerly inlines every SVG under src/icons as raw markup, keyed by path relative
// to that directory (e.g. "menu", "flags/flag_en"), and injects the `class` prop
// directly onto the root <svg> element so sizing/utility classes behave exactly
// like astro-icon did (no extra wrapper box affecting flex/grid layouts).
const rawIcons = import.meta.glob("../icons/**/*.svg", {
	eager: true,
	query: "?raw",
	import: "default",
}) as Record<string, string>;

const icons: Record<string, string> = {};
for (const [path, content] of Object.entries(rawIcons)) {
	const name = path.replace("../icons/", "").replace(/\.svg$/, "");
	icons[name] = content;
}

export interface IconProps {
	name: string;
	class?: string;
}

export function Icon(props: IconProps) {
	const markup = () => {
		const raw = icons[props.name];
		if (!raw) {
			if (import.meta.env.DEV) {
				console.warn(`[Icon] unknown icon "${props.name}"`);
			}
			return "";
		}
		return props.class ? raw.replace("<svg ", `<svg class="${props.class}" `) : raw;
	};

	return <span style={{ display: "contents" }} innerHTML={markup()} />;
}

export default Icon;
