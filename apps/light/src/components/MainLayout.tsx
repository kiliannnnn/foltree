import type { JSX } from "solid-js";
import { BaseLayout } from "./BaseLayout";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FAB } from "./FAB";

export interface MainLayoutProps {
	title?: string;
	description?: string;
	fab?: boolean;
	children?: JSX.Element;
}

export function MainLayout(props: MainLayoutProps) {
	const fab = props.fab ?? true;

	return (
		<BaseLayout title={props.title} description={props.description}>
			<div class="flex min-h-screen flex-col">
				<div class={fab ? "hidden md:block" : ""}>
					<Header />
				</div>
				<div class="grow">{props.children}</div>
				<div class={fab ? "hidden md:block" : ""}>
					<Footer />
				</div>
				{fab && <FAB />}
			</div>
		</BaseLayout>
	);
}

export default MainLayout;
