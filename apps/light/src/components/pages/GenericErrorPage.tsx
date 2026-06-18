import { useLocation } from "@solidjs/router";
import { getLangFromPathname, useTranslations } from "~/i18n/utils";
import { BaseLayout } from "~/components/BaseLayout";
import { ErrorPage } from "~/components/ErrorPage";

export interface GenericErrorPageProps {
	code: "401" | "403" | "404" | "418" | "503" | "maintenance";
	httpCode: "401" | "403" | "404" | "418" | "503";
	showGoBack?: boolean;
}

export function GenericErrorPage(props: GenericErrorPageProps) {
	const location = useLocation();
	const lang = (new URLSearchParams(location.search).get("l") as any) || getLangFromPathname(location.pathname);
	const t = useTranslations(lang);
	const showGoBack = props.showGoBack ?? true;

	return (
		<BaseLayout title={t(`error.${props.code}.title` as any)}>
			<ErrorPage
				code={props.httpCode}
				title={t(`error.${props.code}.title` as any)}
				message={t(`error.${props.code}.message` as any)}
				primaryHref="/"
				primaryLabel={t("error.home")}
				actions={
					<div class="flex items-center gap-4">
						{showGoBack && (
							<button
								type="button"
								onClick={() => window.history.back()}
								class="btn btn-secondary px-8 text-base font-semibold"
							>
								{t("error.goBack")}
							</button>
						)}
						<a href="/" class="btn btn-primary px-8 text-base font-semibold">
							{t("error.home")}
						</a>
					</div>
				}
			/>
		</BaseLayout>
	);
}

export default GenericErrorPage;
