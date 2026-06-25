import { Component, Match, Show, Switch, createResource, createSignal, onMount } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Avatar, Badge, Button, Card } from "@galaxy/ui";
import { supabase } from "core";
import SignOutButton from "../components/SignOutButton";
import { t } from "../i18n";
import { getSubscription } from "../lib/billing";

export const Profile: Component = () => {
  const navigate = useNavigate();
  const [user, setUser] = createSignal<any | null>(null);
  const [billing] = createResource(() => user()?.id, () => getSubscription());
  const statClass = "rounded-md bg-[var(--surface-sunken)] p-3";

  const refreshUser = async () => {
    try {
      const res: any = await supabase?.auth.getUser();
      setUser(res?.error ? null : res?.data?.user ?? null);
    } catch (err: any) {
      console.error("getUser failed", err);
      setUser(null);
    }
  };

  onMount(async () => {
    await refreshUser();
    if (!user()) navigate("/signin", { replace: true });
  });

  const handleSignOut = async () => {
    try {
      await supabase?.auth.signOut();
      setUser(null);
      navigate("/signin", { replace: false });
    } catch (err: any) {
      console.error("Sign out failed", err);
    }
  };

  return (
    <Switch fallback={<div class="p-4">Loading...</div>}>
      <Match when={user()}>
        <div class="px-4 py-6">
          <header class="mb-6 flex items-center gap-4">
            <Avatar name={user()?.email || "User"} size="xl" />
            <div>
              <h1 class="text-2xl font-bold">{user()?.email ?? "Profile"}</h1>
              <div class="mt-1 flex items-center gap-2">
                <Badge>{t("profile.proLabel")}</Badge>
                <span class="text-sm text-[var(--text-muted)]">{user()?.email}</span>
              </div>
            </div>
          </header>

          <Show when={billing()?.subscription}>
            {(subscription) => (
              <Card class="mb-4">
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 class="text-lg font-semibold">{subscription().productName}</h2>
                    <p class="text-sm text-[var(--text-muted)]">
                      {subscription().status} — {t("profile.periodEnds")} {new Date(subscription().currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={subscription().cancelAtPeriodEnd ? "warning" : "success"}>
                    {subscription().cancelAtPeriodEnd ? t("profile.cancellationPending") : t("profile.activeSubscription")}
                  </Badge>
                </div>
                <div class="mt-4">
                  <Button href="/account/subscription" size="sm">{t("profile.manageSubscription")}</Button>
                </div>
              </Card>
            )}
          </Show>

          <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Card class="md:col-span-2">
              <h2 class="text-lg font-semibold">{t("profile.overviewTitle")}</h2>
              <p class="mt-2 text-[var(--text-muted)]">{t("profile.overviewDescription")}</p>

              <div class="mt-4">
                <h3 class="mb-2 text-sm text-[var(--text-muted)]">{t("profile.recentActivityHeader")}</h3>
                <ul class="space-y-2">
                  <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
                    <div>
                      <div class="font-medium">{t("activity.deployed")}</div>
                      <div class="text-sm text-[var(--text-muted)]">{t("activity.deployedDetail")}</div>
                    </div>
                  </li>
                  <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
                    <div>
                      <div class="font-medium">{t("activity.updatedTokens")}</div>
                      <div class="text-sm text-[var(--text-muted)]">{t("activity.updatedTokensDetail")}</div>
                    </div>
                  </li>
                </ul>
              </div>
            </Card>

            <Card>
              <h2 class="text-lg font-semibold">{t("profile.statsTitle")}</h2>
              <div class="mt-3 grid grid-cols-1 gap-2">
                <div class={statClass}>
                  <div class="text-sm text-[var(--text-muted)]">{t("label.projects")}</div>
                  <div class="text-xl font-semibold">3</div>
                  <div class="text-xs text-[var(--text-subtle)]">{t("label.thisMonth")}</div>
                </div>
                <div class={statClass}>
                  <div class="text-sm text-[var(--text-muted)]">{t("label.components")}</div>
                  <div class="text-xl font-semibold">48</div>
                  <div class="text-xs text-[var(--text-subtle)]">{t("label.inUse")}</div>
                </div>
                <div class={statClass}>
                  <div class="text-sm text-[var(--text-muted)]">{t("label.languages")}</div>
                  <div class="text-xl font-semibold">4</div>
                  <div class="text-xs text-[var(--text-subtle)]">{t("label.shipped")}</div>
                </div>
              </div>
            </Card>
          </section>

          <div class="mt-6 flex justify-center">
            <SignOutButton onSignOut={handleSignOut} t={t} />
          </div>
        </div>
      </Match>
    </Switch>
  );
};

export default Profile;
