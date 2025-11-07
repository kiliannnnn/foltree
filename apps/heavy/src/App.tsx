import type { JSX } from "solid-js";
import Main from "./layouts/Main";
import "./App.css";

type Props = { children?: JSX.Element };

function App(props: Props) {
  return <Main>{props.children}</Main>;
}

export default App;
