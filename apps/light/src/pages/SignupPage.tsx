import { useLocation } from "@solidjs/router";
import { Button, Card, IconButton, Input } from "@galaxy/ui";
import { getLangFromPathname, getRelativeLocaleUrl, useTranslations, useTranslationsRoute } from "~/i18n/utils";
import { Icon } from "~/components/Icon";
import { Theme } from "~/components/ThemeIsland";
import { BaseLayout } from "~/components/BaseLayout";

export function SignupPage() {
	const location = useLocation();
	const lang = getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const tRoute = useTranslationsRoute(lang);

	return (
		<BaseLayout title={t("auth.signup")}>
			<div class="grid min-h-screen place-items-center bg-[var(--surface-sunken)] px-4">
				<Card class="w-full max-w-md" elevation="lg">
					<div class="grid grid-cols-3 items-center">
						<IconButton href={getRelativeLocaleUrl(lang, "")} label="Back home"><Icon name="left-arr" class="w-full h-full" /></IconButton>
						<h1 class="text-3xl font-bold text-center">{t("auth.signup")}</h1>
						<div class="flex justify-end">
							<Theme />
						</div>
					</div>

					<p class="mt-3 text-center text-sm text-muted-foreground">
						{t("auth.alreadyHaveAccount")}{" "}
						<a href={getRelativeLocaleUrl(lang, tRoute("signin"))} class="text-[var(--text-link)] hover:underline">
							{t("auth.signin")}
						</a>
					</p>

					<form action="/api/auth/signup" method="post" class="mt-6 space-y-4">
						<Input type="text" name="username" id="username" label={t("auth.username")} placeholder={t("auth.username")} required />

						<Input type="email" name="email" id="email" label={t("auth.email")} placeholder={t("auth.email")} required />

						<Input type="password" name="password" id="password" label={t("auth.password")} placeholder={t("auth.password")} required />

						<Button type="submit" fullWidth>
							{t("auth.signup")}
						</Button>
					</form>
				</Card>
			</div>
		</BaseLayout>
	);
}

export default SignupPage;
