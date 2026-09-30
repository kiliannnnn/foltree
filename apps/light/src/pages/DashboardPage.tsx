import { createResource, Show, For } from "solid-js";
import { getRequestEvent, isServer } from "solid-js/web";
import { createAsync, useLocation } from "@solidjs/router";
import { Alert, Badge, Button, Card, CardHeader, Select } from "@galaxy/ui";
import type { BillingProduct, BillingSubscriptionResponse } from "types";
import { getLangFromPathname } from "~/i18n/utils";
import { MainLayout } from "~/components/MainLayout";
import { getSession } from "~/lib/session";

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
	const session = createAsync(() => getSession());

	if (lang !== "en") {
		return (
			<MainLayout title={simpleTitleByLang[lang]} user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
				<pre>{JSON.stringify(session()?.user ?? null, null, 2)}</pre>
			</MainLayout>
		);
	}

	const [data] = createResource(async () => {
		const event = isServer ? getRequestEvent() : undefined;
		const url = event ? new URL("/api/billing/subscription", event.request.url) : "/api/billing/subscription";
		const response = await fetch(url, event ? { headers: { cookie: event.request.headers.get("cookie") ?? "" } } : undefined);
		const json = (await response.json()) as {
			subscription: BillingSubscriptionResponse["subscription"] | null;
			plans: BillingProduct[];
			billingError: string;
		};
		if (!response.ok) return { subscription: null, plans: [], billingError: "Billing is temporarily unavailable." };
		return json;
	});

	return (
		<MainLayout title="Dashboard" user={session()?.user ?? null} isAdmin={session()?.isAdmin ?? false}>
			<section class="container mx-auto px-6 py-10 space-y-6">
				<div>
					<p class="text-sm uppercase tracking-widest text-primary">Account</p>
					<h1 class="mt-2 text-3xl font-black">Subscription</h1>
					<p class="mt-2 text-muted-foreground">Signed in as {session()?.user?.email ?? ""}.</p>
				</div>

				<Show when={data()}>
					{(value) => (
						<Show
							when={!value().billingError}
							fallback={<Alert variant="danger">{value().billingError}</Alert>}
						>
							<Show
								when={value().subscription}
								fallback={
									<Card elevation="lg">
										<CardHeader title="No active subscription" subtitle="Choose a plan to start a subscription linked to this account." />
										<div class="mt-2"><Button href="/pricing">View plans</Button></div>
									</Card>
								}
							>
								{(subscription) => (
									<div class="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
										<Card elevation="lg">
												<div class="flex flex-wrap items-start justify-between gap-3">
													<div>
														<h2 class="text-2xl font-bold">{subscription().productName}</h2>
														<p class="text-sm text-muted-foreground">{subscription().status.replace("_", " ")}</p>
													</div>
													<Badge variant={subscription().cancelAtPeriodEnd ? "warning" : "success"}>
														{subscription().cancelAtPeriodEnd ? "Cancels at period end" : "Current"}
													</Badge>
												</div>
												<p class="mt-4">
													Current period ends{" "}
													{new Intl.DateTimeFormat("en", { dateStyle: "long" }).format(new Date(subscription().currentPeriodEnd))}.
												</p>
												<div class="mt-4 flex flex-wrap gap-3">
													<form method="post" action="/api/billing/subscription">
														<input type="hidden" name="action" value="portal" />
														<Button type="submit" variant="secondary">Invoices and payment methods</Button>
													</form>
													{subscription().cancelAtPeriodEnd ? (
														<form method="post" action="/api/billing/subscription">
															<input type="hidden" name="action" value="resume" />
															<Button type="submit">Resume subscription</Button>
														</form>
													) : (
														<form method="post" action="/api/billing/subscription">
															<input type="hidden" name="action" value="cancel" />
															<Button type="submit" variant="danger">Cancel at period end</Button>
														</form>
													)}
												</div>
										</Card>

										<Card elevation="lg">
												<CardHeader title="Change plan" />
												<form method="post" action="/api/billing/subscription" class="space-y-4">
													<input type="hidden" name="action" value="change" />
													<Select name="planId" required>
														<For each={data()!.plans.filter((plan) => plan.id !== subscription().productId)}>
															{(plan) => (
																<option value={plan.id}>
																	{plan.name} - {plan.priceLabel}
																</option>
															)}
														</For>
													</Select>
													<Button type="submit" fullWidth>Change immediately</Button>
												</form>
										</Card>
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
