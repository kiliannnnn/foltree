import type { JSX } from "solid-js";
import { BaseLayout } from "./BaseLayout";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { Footer } from "./Footer";
import { FAB } from "./FAB";

export interface MainLayoutProps {
	title?: string;
	description?: string;
	sidebar?: boolean;
	fab?: boolean;
	user: { id: string } | null;
	isAdmin: boolean;
	children?: JSX.Element;
}

export function MainLayout(props: MainLayoutProps) {
	const sidebar = props.sidebar ?? false;
	const fab = props.fab ?? true;

	return (
		<BaseLayout title={props.title} description={props.description}>
			<div class="flex min-h-screen flex-col">
				{sidebar ? (
					<div class={fab ? "hidden md:block" : ""}>
						<Sidebar user={props.user} isAdmin={props.isAdmin} />
					</div>
				) : (
					<div class={fab ? "hidden md:block" : ""}>
						<Header user={props.user} isAdmin={props.isAdmin} />
					</div>
				)}
				<div class={sidebar ? (fab ? "grow md:ml-16 lg:ml-64" : "grow ml-16 lg:ml-64") : "grow"}>
					{props.children}
				</div>
				{!sidebar && (
					<div class={fab ? "hidden md:block" : ""}>
						<Footer />
					</div>
				)}
				{fab && <FAB user={props.user} isAdmin={props.isAdmin} />}
			</div>
		</BaseLayout>
	);
}

export default MainLayout;
