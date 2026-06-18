import { GenericErrorPage } from "~/components/pages/GenericErrorPage";

export default function Route() {
	return <GenericErrorPage code="maintenance" httpCode="503" showGoBack={false} />;
}
