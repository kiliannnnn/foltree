import { createSignal } from "solid-js";
import { A } from "@solidjs/router";
import { Alert, Button, Card, Icon, Input } from "@galaxy/ui";
import { ThemeToggle } from "@galaxy/ui";

export interface SignUpFormProps {
  onSubmit: (email: string, password: string, username?: string) => Promise<void>;
  t?: (key: string) => string;
}

export function SignUpForm(props: SignUpFormProps) {
  const [username, setUsername] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [password, setPassword] = createSignal("");
  const [confirmPassword, setConfirmPassword] = createSignal("");
  const [loading, setLoading] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);
  const [message, setMessage] = createSignal<string | null>(null);
  const label = (key: string, fallback: string) => props.t?.(key) ?? fallback;

  const handleSubmit = async (event: Event) => {
    event.preventDefault();
    if (password() !== confirmPassword()) {
      setError(label("auth.passwordsDoNotMatch", "Passwords do not match"));
      return;
    }
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      await props.onSubmit(email(), password(), username());
      setMessage(label("auth.checkEmailConfirmation", "Check your email for confirmation"));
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
        <h1 class="text-center text-3xl font-bold">{label("auth.signup", "Sign up")}</h1>
        <div class="flex justify-end">
          <ThemeToggle />
        </div>
      </div>

      <p class="mt-4 text-center text-sm text-[var(--text-muted)]">
        {label("auth.alreadyHaveAccount", "Already have an account?")}{" "}
        <A href="/signin" class="text-[var(--text-link)] hover:underline">
          {label("auth.signin", "Sign in")}
        </A>
      </p>

      <form onSubmit={handleSubmit} class="mt-6 grid gap-4">
        <Input label={label("auth.username", "Username")} placeholder={label("auth.username", "Username")} value={username()} onInput={(event) => setUsername(event.currentTarget.value)} required />
        <Input type="email" label={label("auth.email", "Email")} placeholder={label("auth.email", "Email")} value={email()} onInput={(event) => setEmail(event.currentTarget.value)} required />
        <Input type="password" label={label("auth.password", "Password")} placeholder={label("auth.password", "Password")} value={password()} onInput={(event) => setPassword(event.currentTarget.value)} required />
        <Input type="password" label={label("auth.confirmPassword", "Confirm password")} placeholder={label("auth.confirmPassword", "Confirm password")} value={confirmPassword()} onInput={(event) => setConfirmPassword(event.currentTarget.value)} required />
        <Button type="submit" fullWidth loading={loading()}>
          {loading() ? label("auth.creatingAccount", "Creating account...") : label("auth.signup", "Sign up")}
        </Button>
        {error() && <Alert variant="danger">{error()}</Alert>}
        {message() && <Alert variant="success">{message()}</Alert>}
      </form>
    </Card>
  );
}

export default SignUpForm;
