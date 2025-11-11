import { Component, createSignal } from "solid-js";
import { Card, CardBody } from "../../molecules";
import { Icon } from "../../atoms/Icon";
import { Theme } from "../Theme";

export interface SignInFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  onForgotPassword?: () => void;
  t: (key: string) => string;
}

export const SignInForm: Component<SignInFormProps> = (props) => {
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await props.onSubmit(email(), password());
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card class="w-full max-w-md bg-base-100/60">
      <CardBody>
        <div class="grid grid-cols-3 items-center mb-4">
          <a href="/" class="text-primary hover:underline flex items-center">
            <Icon name="left-arr" class="w-6 h-6 mr-2" />
          </a>
          <h1 class="text-3xl font-bold text-center">{props.t("auth.signin")}</h1>
          <div class="flex justify-end">
            <Theme />
          </div>
        </div>

        <p class="text-center mt-2 text-sm">
          {props.t("auth.newHere")} <a href="/signup" class="text-primary hover:underline">{props.t("auth.createAccount")}</a>
        </p>

        <form onSubmit={handleSubmit} class="space-y-4 mt-6">
          <div>
            <label for="email" class="block text-sm font-medium">{props.t("auth.email")}</label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder={props.t("auth.email")}
              class="input input-bordered w-full mt-1"
              value={email()}
              onInput={(e: any) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label for="password" class="block text-sm font-medium">{props.t("auth.password")}</label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder={props.t("auth.password")}
              class="input input-bordered w-full mt-1"
              value={password()}
              onInput={(e: any) => setPassword(e.target.value)}
              required
            />
          </div>

          <a href="/" class="text-primary hover:underline">{props.t("auth.forgotPassword")}</a>

          <button class="btn btn-primary w-full mt-2" type="submit" disabled={loading()}>
            {loading() ? (props.t("auth.signingIn") ?? "Signing in...") : props.t("auth.signin")}
          </button>
          {error() && <div class="text-sm text-red-600">{error()}</div>}
        </form>
      </CardBody>
    </Card>
  );
};