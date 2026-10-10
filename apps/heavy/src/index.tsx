/* @refresh reload */
import { render } from "solid-js/web";
import { Router, Route } from "@solidjs/router";

import App from "./App";
import Home from "./pages/Home";
import About from "./pages/About";
import Settings from "./pages/Settings";
import ErrorPage from "./pages/ErrorPage";
import NotFound from "./pages/NotFound";

render(
	() => (
		<Router root={App}>
			<Route path="/" component={Home} />
			<Route path="/about" component={About} />
			<Route path="/settings" component={Settings} />
			<Route path="/error/:status" component={ErrorPage} />
			<Route path="*" component={NotFound} />
		</Router>
	),
	document.getElementById("root") as HTMLElement
);
