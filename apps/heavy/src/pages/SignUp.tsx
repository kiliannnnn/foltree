import { Component, onMount } from "solid-js";
import { useNavigate } from "@solidjs/router";
import SignUpForm from "../components/SignUpForm";
import { supabase } from "core";
import { t } from "../i18n";

export const SignUp: Component = () => {
  const navigate = useNavigate();

  const handleSignUp = async (email: string, password: string, username?: string) => {
    const res: any = await supabase?.auth.signUp({
      email,
      password,
      options: { data: { username } },
    });
    console.debug("signUp result", res);
    if (res?.error) {
      throw new Error(res.error.message || String(res.error));
    }
    navigate("/signin", { replace: true });
  };

  onMount(async () => {
    const res: any = await supabase?.auth.getUser();
    if (res?.data?.user) {
      navigate("/profile", { replace: true });
    }
  });

  return (
    <div class="flex h-dvh items-center justify-center overflow-hidden bg-[var(--bg)] px-4">
      <SignUpForm onSubmit={handleSignUp} t={t} />
    </div>
  );
};

export default SignUp;
