// @refresh reload
import { createHandler, StartServer } from "@solidjs/start/server";
import { getRequestEvent } from "solid-js/web";
import { getLangFromUrl } from "~/i18n/utils";

export default createHandler(() => (
  <StartServer
    document={({ assets, children, scripts }) => {
      const event = getRequestEvent();
      const lang = event ? getLangFromUrl(new URL(event.request.url)) : "en";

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
            <meta name="apple-mobile-web-app-title" content="Galaxy" />
            <link rel="manifest" href="/site.webmanifest" />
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
