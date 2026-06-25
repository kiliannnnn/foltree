import type { JSX } from "solid-js";
import { Button } from "@galaxy/ui";
import { Theme } from "./ThemeIsland";

export interface ErrorPageProps {
	code: string;
	title: string;
	message: string;
	primaryHref?: string;
	primaryLabel?: string;
	secondaryHref?: string;
	secondaryLabel?: string;
	actions?: JSX.Element;
}

export function ErrorPage(props: ErrorPageProps) {
	const primaryHref = props.primaryHref ?? "/";
	const primaryLabel = props.primaryLabel ?? "Return home";

	return (
		<section class="relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[var(--surface-sunken)] px-4 py-14 text-[var(--text)] sm:px-6 sm:py-16">
			<div class="absolute inset-0 opacity-40" aria-hidden="true">
				<div class="absolute inset-y-0 left-1/2 w-160 -translate-x-1/2 rounded-full bg-linear-to-r from-[var(--accent)] via-[var(--success)] to-[var(--warning)] blur-3xl" />
				<div class="absolute -bottom-24 right-10 h-72 w-72 rounded-full bg-[var(--accent-subtle)] blur-3xl" />
			</div>

			<div class="relative z-10 w-full max-w-3xl rounded-3xl border border-[var(--border)] bg-[var(--surface)]/80 p-6 shadow-2xl backdrop-blur sm:p-8">
				<div class="flex min-h-112 flex-col gap-4 sm:gap-6">
					<div class="flex items-start justify-between text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--accent)] sm:text-xs sm:tracking-[0.35em]">
						<span>Astronomia</span>
						<Theme />
					</div>

					<div class="flex flex-1 flex-col items-center justify-center gap-6 py-6 text-center">
						<p class="bg-linear-to-r from-[var(--accent)] via-[var(--success)] to-[var(--warning)] bg-clip-text text-6xl font-black leading-none text-transparent sm:text-7xl md:text-8xl">
							{props.code}
						</p>
						<div>
							<h1 class="text-2xl font-semibold text-[var(--text)] sm:text-3xl">{props.title}</h1>
							<p class="mt-2 text-base text-muted-foreground sm:text-lg">{props.message}</p>
						</div>
					</div>

					<div class="flex flex-wrap items-center justify-center gap-3 pt-4 sm:gap-4">
						{props.actions ? (
							props.actions
						) : (
							<>
								<Button href={primaryHref} size="lg" class="font-semibold">
									{primaryLabel}
								</Button>
								{props.secondaryHref && props.secondaryLabel && (
									<Button href={props.secondaryHref} variant="secondary" size="lg" class="font-semibold">
										{props.secondaryLabel}
									</Button>
								)}
							</>
						)}
					</div>
				</div>
			</div>
		</section>
	);
}

export default ErrorPage;
