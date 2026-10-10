import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { CatalogContent } from "~/components/pages/CatalogContent";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: { title: "Products", description: "Browse products and services available for secure online purchase." },
	fr: { title: "Produits", description: "Découvrez les produits et services disponibles à l'achat en ligne sécurisé." },
	es: { title: "Productos", description: "Explora productos y servicios disponibles para una compra segura en línea." },
	ja: { title: "商品", description: "安全にオンライン購入できる商品やサービスをご覧ください。" },
};

export function CatalogPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} description={copy.description} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<CatalogContent />
		</MainLayout>
	);
}

export default CatalogPage;
