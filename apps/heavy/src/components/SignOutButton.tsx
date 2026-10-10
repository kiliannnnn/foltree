import { Button } from "@galaxy/ui";

export type SignOutButtonProps = {
  onSignOut: () => Promise<void>;
  class?: string;
  t?: (key: string) => string;
};

export function SignOutButton(props: SignOutButtonProps) {
  return (
    <Button variant="danger" class={props.class} onClick={props.onSignOut}>
      {props.t?.("auth.signOut") ?? "Sign Out"}
    </Button>
  );
}

export default SignOutButton;
