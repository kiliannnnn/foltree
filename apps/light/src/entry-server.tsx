// @refresh reload
import { createHandler, StartServer } from "@solidjs/start/server";
import { getRequestEvent } from "solid-js/web";
import { isValidUrl } from "core";
import { getLangFromUrl } from "~/i18n/utils";

// The full script src Rybbit hands out, site id included as `?siteId=`. Read per
// request from the runtime environment first: `import.meta.env` is inlined at
// build time, and a container build has no .env, so it would bake in `undefined`
// and ignore the value the platform sets at runtime. `import.meta.env` remains
// the fallback for `vite dev`, which does not put .env values on process.env.
function rybbitScriptUrl(): string | undefined {
  const runtime = (globalThis as { process?: { env?: Record<string, string | undefined> } })
    .process?.env?.PUBLIC_RYBBIT_URL;
  const url = runtime ?? import.meta.env.PUBLIC_RYBBIT_URL;
  return isValidUrl(url) ? url : undefined;
}

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => {
      const event = getRequestEvent();
      const lang = event ? getLangFromUrl(new URL(event.request.url)) : "en";
      const rybbit = rybbitScriptUrl();

      return (
        <html lang={lang}>
          <head>
            <meta charset="utf-8" />
            <meta name="viewport" content="width=device-width" />
            <link rel="sitemap" href="/sitemap-index.xml" />

            <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
            <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
            <link rel="shortcut icon" href="/favicon.ico" />
            <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
            <meta name="apple-mobile-web-app-title" content="Foltree" />
            <link rel="manifest" href="/site.webmanifest" />
            {rybbit ? <script src={rybbit} defer /> : null}
            {assets}
          </head>
          <body class="min-h-screen flex flex-col">
            <div id="app">{children}</div>
            {scripts}
          </body>
        </html>
      );
    }}
  />
));
