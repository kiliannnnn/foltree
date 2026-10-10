import { Component, onMount } from "solid-js";
import { useNavigate, useSearchParams } from "@solidjs/router";
import SignInForm from "../components/SignInForm";
import { supabase } from "core";
import { t } from "../i18n";

export const SignIn: Component = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const destination = () => {
    const value = searchParams.returnTo;
    return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : "/profile";
  };

  const handleSignIn = async (email: string, password: string) => {
    const res: any = await supabase?.auth.signInWithPassword({ email, password });
    console.debug("signInWithPassword result", res);
    if (res?.error) {
      throw new Error(res.error.message || String(res.error));
    }
    if (res?.data?.user) {
      navigate(destination(), { replace: true });
    }
  };

  const handleForgotPassword = () => {
    alert(t("auth.forgotPasswordNotImplemented"));
  };

  onMount(async () => {
    const res: any = await supabase?.auth.getUser();
    if (res?.data?.user) {
      navigate(destination(), { replace: true });
    }
  });

  return (
    <div class="flex h-dvh items-center justify-center overflow-hidden bg-[var(--bg)] px-4">
      <SignInForm
        onSubmit={handleSignIn}
        onForgotPassword={handleForgotPassword}
        t={t}
      />
    </div>
  );
};

export default SignIn;
