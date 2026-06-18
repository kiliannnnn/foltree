import { useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { PricingContent } from "~/components/pages/PricingContent";
import { getLocals } from "~/lib/locals";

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
	const { user, isAdmin } = getLocals();

	return (
		<MainLayout title={copy.title} description={copy.description} user={user} isAdmin={isAdmin}>
			<PricingContent />
		</MainLayout>
	);
}

export default PricingPage;
