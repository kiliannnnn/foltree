import { GenericErrorPage } from "~/components/pages/GenericErrorPage";

export default function Route() {
	return <GenericErrorPage code="503" httpCode="503" />;
}
