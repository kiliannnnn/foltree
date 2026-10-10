import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: { title: "Administrator", heading: "Admin Panel", welcome: "Welcome to the admin panel" },
	fr: { title: "Administrateur", heading: "Panel d'administration", welcome: "Bienvenue dans le panel d'administration" },
	es: { title: "Administración", heading: "Panel de administración", welcome: "Bienvenido al panel de administración" },
	ja: { title: "管理者", heading: "管理者パネル", welcome: "管理者パネルへようこそ" },
};

export function AdministratorPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<h2>{copy.heading}</h2>
			<p>{copy.welcome}</p>
		</MainLayout>
	);
}

export default AdministratorPage;
