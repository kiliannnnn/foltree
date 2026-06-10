import { ErrorBoundary, type JSX } from "solid-js";
import Main from "./layouts/Main";
import ErrorPage from "./pages/ErrorPage";
import "./App.css";

type Props = { children?: JSX.Element };

function App(props: Props) {
  return <Main><ErrorBoundary fallback={() => <ErrorPage status="500" />}>{props.children}</ErrorBoundary></Main>;
}

export default App;
