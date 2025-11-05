import { createSignal, onMount } from "solid-js";
import Main from "./layouts/Main";
import Home from "./pages/Home";
import Profile from "./pages/Profile";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Components from "./pages/Components";
import "./App.css";

function App() {
  const [route, setRoute] = createSignal<string>("/");

  function updateRoute() {
    const hash = location.hash.replace(/^#/, "") || "/";
    setRoute(hash);
    // scroll to top on route change
    window.scrollTo?.(0, 0);
  }

  onMount(() => {
    updateRoute();
    window.addEventListener("hashchange", updateRoute);
  });

  const view = () => {
    switch (route()) {
      case "/profile":
        return <Profile />;
      case "/about":
        return <About />;
      case "/contact":
        return <Contact />;
      case "/components":
        return <Components />;
      default:
        return <Home />;
    }
  };

  return (
    <Main>
      {view()}
    </Main>
  );
}

export default App;
