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
                      {subscription().status} - period ends {new Date(subscription().currentPeriodEnd).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant={subscription().cancelAtPeriodEnd ? "warning" : "success"}>
                    {subscription().cancelAtPeriodEnd ? "Cancellation pending" : "Active subscription"}
                  </Badge>
                </div>
                <div class="mt-4">
                  <a
                    href="/account/subscription"
                    class="inline-flex h-[var(--control-height-sm)] items-center justify-center rounded-sm border border-transparent bg-[var(--accent)] px-2.5 text-sm font-medium leading-none text-[var(--accent-fg)] shadow-[var(--shadow-xs)] transition-colors hover:bg-[var(--accent-hover)] focus-visible:shadow-[var(--ring-focus)]"
                  >
                    Manage subscription
                  </a>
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
                      <div class="font-medium">{t("activity.eveningRide")}</div>
                      <div class="text-sm text-[var(--text-muted)]">{t("activity.eveningRideDetail")}</div>
                    </div>
                    <div class="text-sm font-semibold">{t("activity.eveningRideCalories")}</div>
                  </li>
                  <li class="flex items-center justify-between rounded-md bg-[var(--surface-sunken)] p-3">
                    <div>
                      <div class="font-medium">{t("activity.strengthTraining")}</div>
                      <div class="text-sm text-[var(--text-muted)]">{t("activity.strengthTrainingDetail")}</div>
                    </div>
                    <div class="text-sm font-semibold">{t("activity.strengthTrainingCalories")}</div>
                  </li>
                </ul>
              </div>
            </Card>

            <Card>
              <h2 class="text-lg font-semibold">{t("profile.statsTitle")}</h2>
              <div class="mt-3 grid grid-cols-1 gap-2">
                <div class={statClass}>
                  <div class="text-sm text-[var(--text-muted)]">{t("label.steps")}</div>
                  <div class="text-xl font-semibold">8,320</div>
                  <div class="text-xs text-[var(--text-subtle)]">{t("label.today")}</div>
                </div>
                <div class={statClass}>
                  <div class="text-sm text-[var(--text-muted)]">{t("label.calories")}</div>
                  <div class="text-xl font-semibold">1,420 kcal</div>
                  <div class="text-xs text-[var(--text-subtle)]">{t("label.burned")}</div>
                </div>
                <div class={statClass}>
                  <div class="text-sm text-[var(--text-muted)]">{t("label.sleep")}</div>
                  <div class="text-xl font-semibold">7h 12m</div>
                  <div class="text-xs text-[var(--text-subtle)]">{t("label.lastNight")}</div>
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
