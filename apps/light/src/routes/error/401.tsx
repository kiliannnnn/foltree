import { GenericErrorPage } from "~/components/pages/GenericErrorPage";

export default function Route() {
	return <GenericErrorPage code="401" httpCode="401" />;
}
