import { Component, createSignal } from "solid-js";
import { Card, CardBody } from "../../molecules";
import { Icon } from "../../atoms/Icon";
import { Theme } from "../Theme";

export interface SignUpFormProps {
  onSubmit: (email: string, password: string, username?: string) => Promise<void>;
  t?: (key: string) => string;
}

export const SignUpForm: Component<SignUpFormProps> = (props) => {
  const [username, setUsername] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [confirmPassword, setConfirmPassword] = createSignal("");
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [message, setMessage] = createSignal<string | null>(null);

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    if (password() !== confirmPassword()) {
      setError(props.t?.("auth.passwordsDoNotMatch") ?? "Passwords do not match");
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      await props.onSubmit(email(), password(), username());
      setMessage(props.t?.("auth.checkEmailConfirmation") ?? "Check your email for confirmation (if required)");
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
          <h1 class="text-3xl font-bold text-center">{props.t?.("auth.signup") ?? "Sign Up"}</h1>
          <div class="flex justify-end">
            <Theme />
          </div>
        </div>

        <p class="text-center mt-2 text-sm">
          {props.t?.("auth.alreadyHaveAccount") ?? "Already have an account?"} <a href="/signin" class="text-primary hover:underline">{props.t?.("auth.signin") ?? "Sign in"}</a>
        </p>

        <form onSubmit={handleSubmit} class="space-y-4 mt-6">
          <div>
            <label for="username" class="block text-sm font-medium">{props.t?.("auth.username") ?? "Username"}</label>
            <input
              type="text"
              name="username"
              id="username"
              placeholder={props.t?.("auth.username") ?? "Username"}
              class="input input-bordered w-full mt-1"
              value={username()}
              onInput={(e: any) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label for="email" class="block text-sm font-medium">{props.t?.("auth.email") ?? "Email"}</label>
            <input
              type="email"
              name="email"
              id="email"
              placeholder={props.t?.("auth.email") ?? "Email"}
              class="input input-bordered w-full mt-1"
              value={email()}
              onInput={(e: any) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label for="password" class="block text-sm font-medium">{props.t?.("auth.password") ?? "Password"}</label>
            <input
              type="password"
              name="password"
              id="password"
              placeholder={props.t?.("auth.password") ?? "Password"}
              class="input input-bordered w-full mt-1"
              value={password()}
              onInput={(e: any) => setPassword(e.target.value)}
              required
            />
          </div>

          <div>
            <label for="confirmPassword" class="block text-sm font-medium">{props.t?.("auth.confirmPassword") ?? "Confirm Password"}</label>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              placeholder={props.t?.("auth.confirmPassword") ?? "Confirm Password"}
              class="input input-bordered w-full mt-1"
              value={confirmPassword()}
              onInput={(e: any) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <button class="btn btn-primary w-full" type="submit" disabled={loading()}>
            {loading() ? (props.t?.("auth.creatingAccount") ?? "Creating account...") : (props.t?.("auth.signup") ?? "Sign Up")}
          </button>
          {error() && <div class="text-sm text-red-600">{error()}</div>}
          {message() && <div class="text-sm text-green-700">{message()}</div>}
        </form>
      </CardBody>
    </Card>
  );
};