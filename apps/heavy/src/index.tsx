/* @refresh reload */
import { render } from "solid-js/web";
import { Router, Route } from "@solidjs/router";

import App from "./App";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

render(
	() => (
		<Router root={App}>
			<Route path="/" component={Home} />
			<Route path="/profile" component={Profile} />
			<Route path="/signin" component={SignIn} />
			<Route path="/signup" component={SignUp} />
			<Route path="/about" component={About} />
			<Route path="/contact" component={Contact} />
			<Route path="/settings" component={Settings} />
			<Route path="*" component={NotFound} />
		</Router>
	),
	document.getElementById("root") as HTMLElement
);
