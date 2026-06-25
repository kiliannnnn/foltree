import { createResource, Show } from "solid-js";
import { Button } from "@galaxy/ui";
import { useLocation } from "@solidjs/router";
import { getLangFromPathname, useTranslatedPath } from "~/i18n/utils";
import { isServer } from "solid-js/web";
import { billingProvider } from "~/lib/billing";
import { BaseLayout } from "~/components/BaseLayout";
import { Theme } from "~/components/ThemeIsland";

const translations = {
	en: {
		pageTitle: "Payment successful",
		pageDescription: "Thank you. Your payment was completed successfully.",
		success: "Payment successful",
		defaultTitle: "Thank you for your purchase.",
		defaultMessage: "Your payment has been completed. A confirmation and receipt will be sent to the email address used at checkout.",
		purchase: "Purchase",
		trial: "Trial period",
		confirmation: "Confirmation",
		freeUntil: (date: string) => `Free until ${date}`,
		inbox: "Check your inbox",
		receipt: "Your receipt and payment details are on their way.",
		orderDetails: "Your order confirmation and payment details are on their way.",
		manage: "Manage your purchase",
		manageText: "Visit your dashboard to continue or access billing options.",
		types: {
			tip: ["Thank you for your support", () => "Your tip means a lot.", "Your contribution helps support the continued development and maintenance of Astronomia.", "home", "Return home", "about", "About the project"],
			subscription: ["Subscription confirmed", (name: string) => `Welcome to ${name}.`, "Your plan is ready. You can manage your subscription and billing details from your account.", "dashboard", "Open dashboard", "pricing", "View plans"],
			digital: ["Purchase complete", (name: string) => `${name} is yours.`, "Check your email for your receipt and any instructions needed to access your purchase.", "dashboard", "Open dashboard", "catalog", "Continue browsing"],
			physical: ["Order confirmed", (name: string) => `We received your order for ${name}.`, "You will receive an email with your receipt and order updates as they become available.", "dashboard", "View your account", "catalog", "Continue browsing"],
			service: ["Booking confirmed", (name: string) => `${name} is confirmed.`, "Check your email for your receipt and any next steps related to the service.", "dashboard", "Open dashboard", "contact", "Contact us"],
			product: ["Payment successful", (name: string) => `Thank you for purchasing ${name}.`, "Your payment is complete. A confirmation and receipt will be sent by email.", "dashboard", "Open dashboard", "catalog", "Continue browsing"],
		},
	},
	fr: {
		pageTitle: "Paiement réussi",
		pageDescription: "Merci. Votre paiement a bien été effectué.",
		success: "Paiement réussi",
		defaultTitle: "Merci pour votre achat.",
		defaultMessage: "Votre paiement est terminé. Une confirmation et un reçu seront envoyés à l’adresse e-mail utilisée lors du paiement.",
		purchase: "Achat",
		trial: "Période d’essai",
		confirmation: "Confirmation",
		freeUntil: (date: string) => `Gratuit jusqu’au ${date}`,
		inbox: "Consultez votre boîte de réception",
		receipt: "Votre reçu et les détails du paiement sont en cours d’envoi.",
		orderDetails: "La confirmation de votre commande et les détails du paiement sont en cours d’envoi.",
		manage: "Gérer votre achat",
		manageText: "Accédez à votre tableau de bord pour continuer ou gérer la facturation.",
		types: {
			tip: ["Merci pour votre soutien", () => "Votre pourboire compte beaucoup.", "Votre contribution soutient le développement et la maintenance continus d’Astronomia.", "home", "Retour à l’accueil", "about", "À propos du projet"],
			subscription: ["Abonnement confirmé", (name: string) => `Bienvenue dans ${name}.`, "Votre offre est prête. Vous pouvez gérer votre abonnement et votre facturation depuis votre compte.", "dashboard", "Ouvrir le tableau de bord", "pricing", "Voir les offres"],
			digital: ["Achat terminé", (name: string) => `${name} vous appartient.`, "Consultez votre e-mail pour obtenir votre reçu et les instructions d’accès à votre achat.", "dashboard", "Ouvrir le tableau de bord", "catalog", "Continuer vos achats"],
			physical: ["Commande confirmée", (name: string) => `Nous avons reçu votre commande pour ${name}.`, "Vous recevrez un e-mail avec votre reçu et les mises à jour de votre commande.", "dashboard", "Voir votre compte", "catalog", "Continuer vos achats"],
			service: ["Réservation confirmée", (name: string) => `${name} est confirmé.`, "Consultez votre e-mail pour obtenir votre reçu et les prochaines étapes liées au service.", "dashboard", "Ouvrir le tableau de bord", "contact", "Nous contacter"],
			product: ["Paiement réussi", (name: string) => `Merci pour votre achat de ${name}.`, "Votre paiement est terminé. Une confirmation et un reçu seront envoyés par e-mail.", "dashboard", "Ouvrir le tableau de bord", "catalog", "Continuer vos achats"],
		},
	},
	es: {
		pageTitle: "Pago realizado",
		pageDescription: "Gracias. Tu pago se ha completado correctamente.",
		success: "Pago realizado",
		defaultTitle: "Gracias por tu compra.",
		defaultMessage: "Tu pago se ha completado. Enviaremos una confirmación y un recibo al correo utilizado durante el pago.",
		purchase: "Compra",
		trial: "Periodo de prueba",
		confirmation: "Confirmación",
		freeUntil: (date: string) => `Gratis hasta el ${date}`,
		inbox: "Revisa tu correo",
		receipt: "Tu recibo y los detalles del pago están en camino.",
		orderDetails: "La confirmación del pedido y los detalles del pago están en camino.",
		manage: "Gestiona tu compra",
		manageText: "Visita tu panel para continuar o acceder a las opciones de facturación.",
		types: {
			tip: ["Gracias por tu apoyo", () => "Tu propina significa mucho.", "Tu contribución ayuda a mantener el desarrollo y mantenimiento de Astronomia.", "home", "Volver al inicio", "about", "Acerca del proyecto"],
			subscription: ["Suscripción confirmada", (name: string) => `Te damos la bienvenida a ${name}.`, "Tu plan está listo. Puedes gestionar la suscripción y la facturación desde tu cuenta.", "dashboard", "Abrir el panel", "pricing", "Ver planes"],
			digital: ["Compra completada", (name: string) => `${name} ya es tuyo.`, "Revisa tu correo para ver el recibo y las instrucciones de acceso a tu compra.", "dashboard", "Abrir el panel", "catalog", "Seguir comprando"],
			physical: ["Pedido confirmado", (name: string) => `Hemos recibido tu pedido de ${name}.`, "Recibirás un correo con el recibo y las novedades del pedido.", "dashboard", "Ver tu cuenta", "catalog", "Seguir comprando"],
			service: ["Reserva confirmada", (name: string) => `${name} está confirmado.`, "Revisa tu correo para ver el recibo y los próximos pasos relacionados con el servicio.", "dashboard", "Abrir el panel", "contact", "Contáctanos"],
			product: ["Pago realizado", (name: string) => `Gracias por comprar ${name}.`, "Tu pago se ha completado. Enviaremos una confirmación y un recibo por correo.", "dashboard", "Abrir el panel", "catalog", "Seguir comprando"],
		},
	},
	ja: {
		pageTitle: "お支払いが完了しました",
		pageDescription: "ありがとうございます。お支払いが正常に完了しました。",
		success: "お支払い完了",
		defaultTitle: "ご購入ありがとうございます。",
		defaultMessage: "お支払いが完了しました。決済時に使用したメールアドレスへ確認書と領収書をお送りします。",
		purchase: "購入内容",
		trial: "無料トライアル",
		confirmation: "確認",
		freeUntil: (date: string) => `${date}まで無料`,
		inbox: "メールをご確認ください",
		receipt: "領収書とお支払いの詳細をメールでお送りします。",
		orderDetails: "注文確認とお支払いの詳細をメールでお送りします。",
		manage: "購入を管理",
		manageText: "ダッシュボードから購入内容や請求設定を確認できます。",
		types: {
			tip: ["ご支援ありがとうございます", () => "チップをありがとうございます。", "ご支援はAstronomiaの継続的な開発とメンテナンスに役立てられます。", "home", "ホームへ戻る", "about", "プロジェクトについて"],
			subscription: ["サブスクリプションを確認しました", (name: string) => `${name}へようこそ。`, "プランの準備ができました。アカウントからサブスクリプションと請求情報を管理できます。", "dashboard", "ダッシュボードを開く", "pricing", "プランを見る"],
			digital: ["購入が完了しました", (name: string) => `${name}をご利用いただけます。`, "領収書と購入内容へのアクセス方法をメールでご確認ください。", "dashboard", "ダッシュボードを開く", "catalog", "商品を見続ける"],
			physical: ["注文を確認しました", (name: string) => `${name}のご注文を受け付けました。`, "領収書と注文状況をメールでお知らせします。", "dashboard", "アカウントを見る", "catalog", "商品を見続ける"],
			service: ["予約を確認しました", (name: string) => `${name}の予約が確定しました。`, "領収書とサービスに関する次の手順をメールでご確認ください。", "dashboard", "ダッシュボードを開く", "contact", "お問い合わせ"],
			product: ["お支払いが完了しました", (name: string) => `${name}をご購入いただきありがとうございます。`, "お支払いが完了しました。確認書と領収書をメールでお送りします。", "dashboard", "ダッシュボードを開く", "catalog", "商品を見続ける"],
		},
	},
} as const;

export function SuccessPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const translatePath = useTranslatedPath(lang);
	const checkoutId = () => (isServer ? new URLSearchParams(location.search).get("checkout_id") : undefined);

	const [purchase] = createResource(checkoutId, (id) => (id ? billingProvider.purchaseSummary(id) : Promise.resolve(null)));

	const copy = translations[lang];

	return (
		<BaseLayout title={copy.pageTitle} description={copy.pageDescription}>
			<Show
				when={!purchase.loading}
				fallback={<section class="relative isolate flex min-h-screen flex-col items-center justify-center bg-[var(--surface-sunken)]" />}
			>
				{(() => {
					const summary = purchase();
					const typeContent = copy.types[summary?.purchaseType ?? "product"];
					const [eyebrow, titleForProduct, purchaseMessage, primaryRoute, primaryLabel, secondaryRoute, secondaryLabel] = typeContent;
					const title = summary ? titleForProduct(summary.productName) : copy.defaultTitle;
					const message = summary ? purchaseMessage : copy.defaultMessage;
					const routeHref = (route: string) => (route === "home" ? translatePath("", lang) : translatePath(route, lang));
					const totalLabel = summary
						? new Intl.NumberFormat(lang, { style: "currency", currency: summary.currency }).format(summary.totalAmount / 100)
						: null;
					const trialEndLabel = summary?.trialEndsAt
						? new Intl.DateTimeFormat(lang, { dateStyle: "long" }).format(summary.trialEndsAt)
						: null;

					return (
						<section class="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--surface-sunken)] px-4 py-14 text-[var(--text)] sm:px-6 sm:py-16">
							<div class="absolute inset-0 opacity-40" aria-hidden="true">
								<div class="absolute inset-y-0 left-1/2 w-160 -translate-x-1/2 rounded-full bg-linear-to-r from-[var(--success)] via-[var(--accent)] to-[var(--warning)] blur-3xl" />
								<div class="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[var(--success-subtle)] blur-3xl" />
							</div>

							<div class="relative z-10 w-full max-w-3xl rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 shadow-2xl backdrop-blur sm:p-8">
								<div class="flex min-h-112 flex-col gap-4 sm:gap-6">
									<div class="flex items-start justify-between text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--success)] sm:text-xs sm:tracking-[0.35em]">
										<span>Astronomia</span>
										<Theme />
									</div>

									<div class="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center">
										<div class="flex h-24 w-24 items-center justify-center rounded-full border border-[var(--success)]/30 bg-[var(--success-subtle)] shadow-xl sm:h-28 sm:w-28">
											<svg viewBox="0 0 24 24" class="h-12 w-12 text-[var(--success)] sm:h-14 sm:w-14" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
												<path d="m5 12 4 4L19 6" />
											</svg>
										</div>

										<div class="max-w-xl">
											<p class="text-xs font-bold uppercase tracking-[0.35em] text-[var(--success)]">{summary ? eyebrow : copy.success}</p>
											<h1 class="mt-3 text-3xl font-black tracking-tight text-[var(--text)] sm:text-4xl">{title}</h1>
											<p class="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">{message}</p>
										</div>

										<Show
											when={summary}
											fallback={
												<div class="grid w-full max-w-xl gap-3 text-left sm:grid-cols-2">
													<div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
														<p class="font-semibold">{copy.inbox}</p>
														<p class="mt-1 text-sm leading-5 text-muted-foreground">{copy.orderDetails}</p>
													</div>
													<div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
														<p class="font-semibold">{copy.manage}</p>
														<p class="mt-1 text-sm leading-5 text-muted-foreground">{copy.manageText}</p>
													</div>
												</div>
											}
										>
											<div class="grid w-full max-w-xl gap-3 text-left sm:grid-cols-2">
												<div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
													<p class="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">{copy.purchase}</p>
													<p class="mt-1 font-semibold">{summary?.productName}</p>
													{totalLabel && <p class="mt-1 text-sm text-muted-foreground">{totalLabel}</p>}
												</div>
												<div class="rounded-2xl border border-[var(--border)] bg-[var(--surface-sunken)] p-4">
													<p class="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)]">
														{trialEndLabel ? copy.trial : copy.confirmation}
													</p>
													<p class="mt-1 font-semibold">{trialEndLabel ? copy.freeUntil(trialEndLabel) : copy.inbox}</p>
													<p class="mt-1 text-sm text-muted-foreground">{copy.receipt}</p>
												</div>
											</div>
										</Show>
									</div>

									<div class="flex flex-wrap items-center justify-center gap-3 pt-4 sm:gap-4">
										<Button href={routeHref(primaryRoute)} size="lg" class="font-semibold">
											{primaryLabel}
											</Button>
										<Button href={routeHref(secondaryRoute)} variant="secondary" size="lg" class="font-semibold">
											{secondaryLabel}
											</Button>
									</div>
								</div>
							</div>
						</section>
					);
				})()}
			</Show>
		</BaseLayout>
	);
}

export default SuccessPage;
