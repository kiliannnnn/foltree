import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { PricingContent } from "~/components/pages/PricingContent";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: { title: "Pricing", description: "Clear, flexible plans designed to grow with you." },
	fr: { title: "Tarifs", description: "Des offres claires et flexibles, conçues pour évoluer avec vos besoins." },
	es: { title: "Precios", description: "Planes claros y flexibles diseñados para crecer contigo." },
	ja: { title: "料金", description: "ニーズに合わせて選べる、分かりやすく柔軟な料金プランです。" },
};

export function PricingPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} description={copy.description} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<PricingContent />
		</MainLayout>
	);
}

export default PricingPage;
