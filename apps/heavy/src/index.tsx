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
import Pricing from "./pages/Pricing";
import Products from "./pages/Products";
import Subscription from "./pages/Subscription";
import ErrorPage from "./pages/ErrorPage";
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
			<Route path="/pricing" component={Pricing} />
			<Route path="/products" component={Products} />
			<Route path="/account/subscription" component={Subscription} />
			<Route path="/billing" component={Pricing} />
			<Route path="/error/:status" component={ErrorPage} />
			<Route path="/maintenance" component={() => <ErrorPage status="maintenance" />} />
			<Route path="*" component={NotFound} />
		</Router>
	),
	document.getElementById("root") as HTMLElement
);
