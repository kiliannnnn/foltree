import { createResource, createSignal, createMemo, For, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { getLangFromPathname } from "~/i18n/utils";
import { billingProvider } from "~/lib/billing";
import type { BillingProductKind } from "~/lib/billing/types";
import { serverOnlySource } from "~/lib/serverOnly";
import { ProductCard } from "~/components/billing/ProductCard";

const copyByLang = {
	en: {
		search: "Search products...",
		filterLabel: "Filter products by type",
		all: "All",
		item: "item",
		items: "items",
		emptyTitle: "No products found",
		emptyText: "Try another search or choose a different product type.",
		clear: "Clear filters",
		unavailableTitle: "The catalog is being prepared",
		unavailableText: "Our current selection will be available here soon.",
		kinds: { subscription: "Subscription", digital: "Digital", physical: "Physical", usage: "Usage", service: "Service" },
	},
	fr: {
		search: "Rechercher des produits...",
		filterLabel: "Filtrer les produits par type",
		all: "Tous",
		item: "article",
		items: "articles",
		emptyTitle: "Aucun produit trouvé",
		emptyText: "Essayez une autre recherche ou choisissez un autre type de produit.",
		clear: "Effacer les filtres",
		unavailableTitle: "Le catalogue est en préparation",
		unavailableText: "Notre sélection sera bientôt disponible ici.",
		kinds: { subscription: "Abonnement", digital: "Numérique", physical: "Physique", usage: "À l’usage", service: "Service" },
	},
	es: {
		search: "Buscar productos...",
		filterLabel: "Filtrar productos por tipo",
		all: "Todos",
		item: "artículo",
		items: "artículos",
		emptyTitle: "No se encontraron productos",
		emptyText: "Prueba otra búsqueda o elige un tipo de producto diferente.",
		clear: "Limpiar filtros",
		unavailableTitle: "El catálogo está en preparación",
		unavailableText: "Nuestra selección estará disponible aquí próximamente.",
		kinds: { subscription: "Suscripción", digital: "Digital", physical: "Físico", usage: "Por uso", service: "Servicio" },
	},
	ja: {
		search: "商品を検索...",
		filterLabel: "商品タイプで絞り込む",
		all: "すべて",
		item: "件",
		items: "件",
		emptyTitle: "商品が見つかりません",
		emptyText: "別の検索語または商品タイプをお試しください。",
		clear: "フィルターを解除",
		unavailableTitle: "カタログを準備中です",
		unavailableText: "商品ラインナップは近日中に公開予定です。",
		kinds: { subscription: "サブスクリプション", digital: "デジタル", physical: "物理商品", usage: "従量制", service: "サービス" },
	},
};

export function CatalogContent() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const copy = copyByLang[lang];
	const [search, setSearch] = createSignal("");
	const [activeKind, setActiveKind] = createSignal<string>("all");

	const [catalogProducts] = createResource(serverOnlySource, () => billingProvider.products({ placement: "catalog" }));

	const orderedProducts = createMemo(() => {
		const products = catalogProducts() ?? [];
		const featured = products.filter((p) => p.featured);
		const standard = products.filter((p) => !p.featured);
		return [...featured, ...standard];
	});

	const kindLabels: Record<BillingProductKind, string> = copy.kinds;
	const availableKinds = createMemo(() => [...new Set(orderedProducts().map((product) => product.kind))]);

	const visibleProducts = createMemo(() => {
		const query = search().trim().toLowerCase();
		return orderedProducts().filter((product) => {
			const matchesKind = activeKind() === "all" || product.kind === activeKind();
			const searchValue = [product.name, product.description, kindLabels[product.kind], product.kind].filter(Boolean).join(" ").toLowerCase();
			const matchesSearch = !query || searchValue.includes(query);
			return matchesKind && matchesSearch;
		});
	});

	return (
		<section class="min-h-[70vh] bg-base-200/40">
			<div class="container mx-auto px-4 py-8 sm:px-6 sm:py-10">
				<div class="sticky top-0 z-20 rounded-2xl border border-base-300 bg-base-100/95 p-3 shadow-sm backdrop-blur sm:p-4">
					<div class="flex flex-col gap-3 lg:flex-row lg:items-center">
						<label class="input input-bordered flex min-w-0 flex-1 items-center gap-2 bg-base-100">
							<svg viewBox="0 0 24 24" class="h-5 w-5 shrink-0 opacity-45" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
								<circle cx="11" cy="11" r="7" />
								<path d="m20 20-4-4" />
							</svg>
							<input
								id="product-search"
								type="search"
								class="min-w-0 grow"
								placeholder={copy.search}
								autocomplete="off"
								value={search()}
								onInput={(e) => setSearch(e.currentTarget.value)}
							/>
						</label>

						<div class="flex min-w-0 gap-2 overflow-x-auto pb-1 lg:pb-0" aria-label={copy.filterLabel}>
							<button
								type="button"
								class={`btn btn-sm shrink-0 ${activeKind() === "all" ? "btn-primary" : "btn-ghost"}`}
								onClick={() => setActiveKind("all")}
							>
								{copy.all}
							</button>
							<For each={availableKinds()}>
								{(kind) => (
									<button
										type="button"
										class={`btn btn-sm shrink-0 ${activeKind() === kind ? "btn-primary" : "btn-ghost"}`}
										onClick={() => setActiveKind(kind)}
									>
										{kindLabels[kind]}
									</button>
								)}
							</For>
						</div>

						<p class="shrink-0 text-sm text-base-content/55">
							<span>{visibleProducts().length}</span>
							<span> {visibleProducts().length === 1 ? copy.item : copy.items}</span>
						</p>
					</div>
				</div>

				<Show
					when={orderedProducts().length > 0}
					fallback={
						<div class="mt-10 rounded-2xl border border-dashed border-base-300 bg-base-100 p-8 text-center">
							<h2 class="text-lg font-bold">{copy.unavailableTitle}</h2>
							<p class="mt-2 text-sm text-base-content/60">{copy.unavailableText}</p>
						</div>
					}
				>
					<div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5">
						<For each={visibleProducts()}>{(product) => <ProductCard product={product} typeLabel={kindLabels[product.kind]} />}</For>
					</div>

					<Show when={visibleProducts().length === 0}>
						<div class="mt-12 rounded-2xl border border-dashed border-base-300 bg-base-100 p-8 text-center">
							<h2 class="text-lg font-bold">{copy.emptyTitle}</h2>
							<p class="mt-2 text-sm text-base-content/60">{copy.emptyText}</p>
							<button
								type="button"
								class="btn btn-ghost btn-sm mt-4"
								onClick={() => {
									setActiveKind("all");
									setSearch("");
								}}
							>
								{copy.clear}
							</button>
						</div>
					</Show>
				</Show>
			</div>
		</section>
	);
}

export default CatalogContent;
