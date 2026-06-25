import { createSignal } from "solid-js";
import { A } from "@solidjs/router";
import { Alert, Button, Card, Icon, Input } from "@galaxy/ui";
import { ThemeToggle } from "@galaxy/ui";

export interface SignInFormProps {
  onSubmit: (email: string, password: string) => Promise<void>;
  onForgotPassword?: () => void;
  t: (key: string) => string;
}

export function SignInForm(props: SignInFormProps) {
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  const handleSubmit = async (event: Event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await props.onSubmit(email(), password());
    } catch (reason: any) {
      setError(reason?.message || String(reason));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card class="w-full max-w-md" elevation="lg">
      <div class="grid grid-cols-3 items-center gap-3">
        <A
          href="/"
          aria-label="Back home"
          title="Back home"
          class="inline-flex h-9 w-9 items-center justify-center rounded-md text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text)] focus-visible:shadow-[var(--ring-focus)]"
        >
          <span class="inline-flex h-[17px] w-[17px]">
            <Icon name="left-arr" class="h-full w-full" ariaHidden />
          </span>
        </A>
        <h1 class="text-center text-3xl font-bold">{props.t("auth.signin")}</h1>
        <div class="flex justify-end">
          <ThemeToggle />
        </div>
      </div>

      <p class="mt-4 text-center text-sm text-[var(--text-muted)]">
        {props.t("auth.newHere")}{" "}
        <A href="/signup" class="text-[var(--text-link)] hover:underline">
          {props.t("auth.createAccount")}
        </A>
      </p>

      <form onSubmit={handleSubmit} class="mt-6 grid gap-4">
        <Input type="email" label={props.t("auth.email")} placeholder={props.t("auth.email")} value={email()} onInput={(event) => setEmail(event.currentTarget.value)} required />
        <Input type="password" label={props.t("auth.password")} placeholder={props.t("auth.password")} value={password()} onInput={(event) => setPassword(event.currentTarget.value)} required />
        <button type="button" class="justify-self-start text-sm text-[var(--text-link)] hover:underline" onClick={props.onForgotPassword}>
          {props.t("auth.forgotPassword")}
        </button>
        <Button type="submit" fullWidth loading={loading()}>
          {loading() ? props.t("auth.signingIn") : props.t("auth.signin")}
        </Button>
        {error() && <Alert variant="danger">{error()}</Alert>}
      </form>
    </Card>
  );
}

export default SignInForm;
