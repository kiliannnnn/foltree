import { createAsync, useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

const copyByLang = {
	en: {
		title: "Terms of Sale",
		heading: "Terms of Sale",
		intro: "These Terms of Sale govern purchases of goods or services offered through this website. This is informational only and not legal advice.",
		s1Title: "1. Scope",
		s1: "Orders placed on the site are subject to acceptance. The seller reserves the right to refuse or cancel orders for any reason.",
		s2Title: "2. Orders and confirmation",
		s2: "When you place an order, you will receive an order confirmation. The contract is formed when the order is accepted by the seller.",
		s3Title: "3. Prices and payment",
		s3: "Prices are shown on the site and may change. Payment must be completed using the methods provided at checkout. Payments are processed by third-party providers — please refer to their terms.",
		s4Title: "4. Taxes and duties",
		s4: "Applicable taxes and import duties may apply and are the responsibility of the buyer where required by law.",
		s5Title: "5. Delivery",
		s5: "Delivery estimates are provided for convenience and are not guaranteed. Digital goods may be delivered immediately via download or email.",
		s6Title: "6. Returns and refunds",
		s6: "Return, refund and cancellation policies depend on the product and local consumer law. Please refer to the specific product page or contact support.",
		s7Title: "7. Warranties and liability",
		s7: "Products are provided as described. To the extent permitted by law, the seller's liability is limited; consult consumer protection laws in your jurisdiction.",
		s8Title: "8. Contact",
		s8Prefix: "For questions about orders, contact:",
		email: "sales@example.com",
		footer: "This summary is informational and does not replace a full contract or legal advice. For formal guidance, consult an attorney.",
	},
	fr: {
		title: "Conditions Générales de Vente (CGV)",
		heading: "Conditions Générales de Vente (CGV)",
		intro: "Les présentes Conditions Générales de Vente régissent les achats effectués via ce site. Ceci est informatif et non un conseil juridique.",
		s1Title: "1. Champ d'application",
		s1: "Les commandes sont soumises à acceptation. Le vendeur se réserve le droit de refuser ou d'annuler une commande.",
		s2Title: "2. Commandes et confirmation",
		s2: "Après commande, vous recevrez une confirmation. Le contrat est formé lors de l'acceptation par le vendeur.",
		s3Title: "3. Prix et paiement",
		s3: "Les prix affichés peuvent évoluer. Le paiement doit être effectué selon les moyens proposés lors du paiement. Les paiements sont traités par des prestataires tiers.",
		s4Title: "4. Taxes",
		s4: "Les taxes et droits d'importation applicables peuvent s'appliquer et relèvent de la responsabilité de l'acheteur si la loi l'exige.",
		s5Title: "5. Livraison",
		s5: "Les délais de livraison sont indicatifs. Les biens numériques peuvent être livrés immédiatement par téléchargement ou email.",
		s6Title: "6. Retours et remboursements",
		s6: "Les politiques de retour/droit de rétractation dépendent du produit et de la législation locale. Consultez la page produit ou contactez le support.",
		s7Title: "7. Garantie et responsabilité",
		s7: "Les produits sont conformes à leur description. Dans la limite permise par la loi, la responsabilité du vendeur est limitée.",
		s8Title: "8. Contact",
		s8Prefix: "Pour toute question relative aux commandes :",
		email: "sales@example.com",
		footer: "Résumé informatif — ne remplace pas un contrat complet ou un avis juridique. Pour tout conseil formel, consultez un avocat.",
	},
	es: {
		title: "Condiciones de venta",
		heading: "Condiciones de venta",
		intro: "Estas Condiciones de venta regulan las compras a través de este sitio. Información general, no asesoramiento legal.",
		s1Title: "1. Alcance",
		s1: "Los pedidos están sujetos a aceptación. El vendedor puede rechazar o cancelar pedidos por cualquier motivo.",
		s2Title: "2. Pedidos y confirmación",
		s2: "Al realizar un pedido recibirás una confirmación. El contrato se forma cuando el vendedor acepta el pedido.",
		s3Title: "3. Precios y pago",
		s3: "Los precios aparecen en el sitio y pueden variar. El pago debe realizarse mediante los métodos ofrecidos. Los pagos son procesados por proveedores externos.",
		s4Title: "4. Impuestos y aranceles",
		s4: "Pueden aplicarse impuestos o aranceles; el comprador es responsable cuando la ley lo requiera.",
		s5Title: "5. Entrega",
		s5: "Los plazos de entrega son estimados y no garantizados. Los productos digitales pueden entregarse inmediatamente.",
		s6Title: "6. Devoluciones y reembolsos",
		s6: "Las políticas de devolución dependen del producto y la legislación local. Consulte la página del producto o contacte a soporte.",
		s7Title: "7. Garantías y responsabilidad",
		s7: "Los productos se proporcionan según su descripción. En la medida permitida por la ley, la responsabilidad del vendedor está limitada.",
		s8Title: "8. Contacto",
		s8Prefix: "Consultas sobre pedidos:",
		email: "sales@example.com",
		footer: "Resumen informativo — no sustituye un contrato ni asesoramiento legal. Para orientación formal, consulte a un abogado.",
	},
	ja: {
		title: "販売条件",
		heading: "販売条件",
		intro: "本販売条件は当サイトでの購入に適用されます。以下は情報提供を目的とした要約であり、法的助言ではありません。",
		s1Title: "1. 適用範囲",
		s1: "注文は販売者の承諾を条件とします。販売者は注文を拒否または取消す権利を有します。",
		s2Title: "2. 注文と確認",
		s2: "注文すると確認が送信されます。販売者が注文を受諾した時点で契約が成立します。",
		s3Title: "3. 価格と支払い",
		s3: "価格はサイトに表示された金額が適用されます。支払いはチェックアウト時に提示された方法で行ってください。決済は外部事業者が処理します。",
		s4Title: "4. 税金・関税",
		s4: "必要に応じて税金や輸入関税が課される場合があり、法令に従い購入者の負担となることがあります。",
		s5Title: "5. 配送",
		s5: "配送の目安は参考であり保証されません。デジタル商品はダウンロードやメールで即時配信されることがあります。",
		s6Title: "6. 返品・返金",
		s6: "返品やキャンセルの取り扱いは商品や現地法に依存します。商品ページやサポートをご確認ください。",
		s7Title: "7. 保証と責任",
		s7: "商品は説明に従って提供されます。法で許容される範囲で、販売者の責任は制限されます。",
		s8Title: "8. お問い合わせ",
		s8Prefix: "注文に関する問い合わせ：",
		email: "sales@example.com",
		footer: "情報提供を目的とした要約です。正式な契約や法的助言に代わるものではありません。正式な助言が必要な場合は弁護士にご相談ください。",
	},
};

export function TermsOfSalePage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const session = createAsync(() => getSession());

	return (
		<MainLayout title={copy.title} sidebar={false} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-20">
				<div class="max-w-3xl mx-auto">
					<h1 class="text-3xl sm:text-4xl font-bold mb-4">{copy.heading}</h1>

					<p class="text-lg text-muted-foreground mb-4">{copy.intro}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s1Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s1}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s2Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s2}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s3Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s3}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s4Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s4}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s5Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s5}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s6Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s6}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s7Title}</h2>
					<p class="text-muted-foreground mb-4">{copy.s7}</p>

					<h2 class="text-lg font-semibold mt-6">{copy.s8Title}</h2>
					<p class="text-muted-foreground mb-4">
						{copy.s8Prefix}{" "}
						<a class="text-primary underline" href={`mailto:${copy.email}`}>
							{copy.email}
						</a>
						.
					</p>

					<p class="text-sm text-muted-foreground mt-8">{copy.footer}</p>
				</div>
			</section>
		</MainLayout>
	);
}

export default TermsOfSalePage;
