// Loaded through `clientOnly`: the workbench reads localStorage and browser
// file APIs, so it never renders on the server.
import { Workbench, webPlatform } from "workbench";

export default function WebWorkbench(props: { lang: string }) {
  return <Workbench platform={webPlatform()} lang={props.lang} class="h-full" />;
}
