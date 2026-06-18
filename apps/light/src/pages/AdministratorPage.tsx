import { useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getLocals } from "~/lib/locals";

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
	const { user, isAdmin } = getLocals();

	return (
		<MainLayout title={copy.title} user={user} isAdmin={isAdmin}>
			<h2>{copy.heading}</h2>
			<p>{copy.welcome}</p>
		</MainLayout>
	);
}

export default AdministratorPage;
