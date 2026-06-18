import { createResource, Show, For } from "solid-js";
import { getRequestEvent } from "solid-js/web";
import { useLocation } from "@solidjs/router";
import type { BillingProductsResponse, BillingSubscriptionResponse } from "types";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getLocals } from "~/lib/locals";
import { billingAccessToken, billingApi } from "~/lib/billing/server";
import { serverOnlySource } from "~/lib/serverOnly";

// The original Astro app only built the full subscription-management UI for the
// English dashboard; the fr/es/ja pages were left as a simple `<pre>` dump of the
// signed-in user. Reproducing that faithfully rather than giving every locale the
// richer UI.
const simpleTitleByLang = {
	en: "Dashboard",
	fr: "Tableau de bord",
	es: "Tablero",
	ja: "ダッシュボード",
};

export function DashboardPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const { user, isAdmin } = getLocals();

	if (lang !== "en") {
		return (
			<MainLayout title={simpleTitleByLang[lang]} user={user} isAdmin={isAdmin}>
				<pre>{JSON.stringify(user, null, 2)}</pre>
			</MainLayout>
		);
	}

	const [data] = createResource(serverOnlySource, async () => {
		const event = getRequestEvent();
		const token = event ? await billingAccessToken(event as any) : undefined;
		try {
			const [subscriptionResponse, plansResponse] = await Promise.all([
				billingApi<BillingSubscriptionResponse>("/billing/subscription", undefined, token),
				billingApi<BillingProductsResponse>("/billing/products?placement=pricing"),
			]);
			return {
				subscription: subscriptionResponse.subscription,
				plans: plansResponse.products,
				billingError: "",
			};
		} catch (error) {
			return {
				subscription: null,
				plans: [],
				billingError: error instanceof Error ? error.message : "Billing is temporarily unavailable.",
			};
		}
	});

	return (
		<MainLayout title="Dashboard" user={user} isAdmin={isAdmin}>
			<section class="container mx-auto px-6 py-10 space-y-6">
				<div>
					<p class="text-sm uppercase tracking-widest text-primary">Account</p>
					<h1 class="mt-2 text-3xl font-black">Subscription</h1>
					<p class="mt-2 text-muted-foreground">Signed in as {user?.email ?? ""}.</p>
				</div>

				<Show when={data()}>
					{(value) => (
						<Show
							when={!value().billingError}
							fallback={<div class="alert alert-error">{value().billingError}</div>}
						>
							<Show
								when={value().subscription}
								fallback={
									<div class="card bg-base-100 shadow-xl">
										<div class="card-body">
											<h2 class="card-title">No active subscription</h2>
											<p>Choose a plan to start a subscription linked to this account.</p>
											<div class="card-actions">
												<a class="btn btn-primary" href="/pricing">
													View plans
												</a>
											</div>
										</div>
									</div>
								}
							>
								{(subscription) => (
									<div class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
										<div class="card bg-base-100 shadow-xl">
											<div class="card-body">
												<div class="flex flex-wrap items-start justify-between gap-3">
													<div>
														<h2 class="card-title text-2xl">{subscription().productName}</h2>
														<p class="text-sm opacity-70">{subscription().status.replace("_", " ")}</p>
													</div>
													<span class={`badge badge-lg ${subscription().cancelAtPeriodEnd ? "badge-warning" : "badge-success"}`}>
														{subscription().cancelAtPeriodEnd ? "Cancels at period end" : "Current"}
													</span>
												</div>
												<p class="mt-4">
													Current period ends{" "}
													{new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(subscription().currentPeriodEnd))}.
												</p>
												<div class="card-actions mt-4">
													<form method="post" action="/api/billing/subscription">
														<input type="hidden" name="action" value="portal" />
														<button class="btn btn-outline">Invoices and payment methods</button>
													</form>
													{subscription().cancelAtPeriodEnd ? (
														<form method="post" action="/api/billing/subscription">
															<input type="hidden" name="action" value="resume" />
															<button class="btn btn-primary">Resume subscription</button>
														</form>
													) : (
														<form method="post" action="/api/billing/subscription">
															<input type="hidden" name="action" value="cancel" />
															<button class="btn btn-error btn-outline">Cancel at period end</button>
														</form>
													)}
												</div>
											</div>
										</div>

										<div class="card bg-base-100 shadow-xl">
											<div class="card-body">
												<h2 class="card-title">Change plan</h2>
												<form method="post" action="/api/billing/subscription" class="space-y-4">
													<input type="hidden" name="action" value="change" />
													<select name="planId" class="select select-bordered w-full" required>
														<For each={data()!.plans.filter((plan) => plan.id !== subscription().productId)}>
															{(plan) => (
																<option value={plan.id}>
																	{plan.name} - {plan.priceLabel}
																</option>
															)}
														</For>
													</select>
													<button class="btn btn-primary w-full">Change immediately</button>
												</form>
											</div>
										</div>
									</div>
								)}
							</Show>
						</Show>
					)}
				</Show>
			</section>
		</MainLayout>
	);
}

export default DashboardPage;
