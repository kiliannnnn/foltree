import { Component, createResource, createSignal, onMount, Show, Switch, Match } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { Card, CardBody, CardTitle, Avatar, Badge, SignOut } from "components";
import { supabase } from "core";
import { t } from "../i18n";
import { getSubscription } from "../lib/billing";

export const Profile: Component = () => {
  const navigate = useNavigate();
  const [user, setUser] = createSignal<any | null>(null);
  const [billing] = createResource(() => user()?.id, () => getSubscription());

  const refreshUser = async () => {
    try {
      const res: any = await supabase?.auth.getUser();
      if (res?.error) {
        setUser(null);
      } else if (res?.data?.user) {
        setUser(res.data.user);
      } else {
        setUser(null);
      }
    } catch (err: any) {
      console.error("getUser failed", err);
      setUser(null);
    } finally {
    }
  };

  onMount(async () => {
    await refreshUser();
    if (!user()) {
      navigate("/signin", { replace: true });
    }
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
    <>
      <Switch fallback={<div class="p-4">Loading…</div>}>
        <Match when={user()}>
          <div class="px-4 py-6">
            <header class="flex items-center gap-4 mb-6">
              <Avatar class="w-16 h-16">{(user()?.email || "U").slice(0, 1).toUpperCase()}</Avatar>
              <div>
                <h1 class="text-2xl font-bold">{user()?.email ?? 'Profile'}</h1>
                <div class="flex items-center gap-2 mt-1">
                  <Badge class="badge">{t('profile.proLabel')}</Badge>
                  <span class="text-sm text-base-content/60">{user()?.email}</span>
                </div>
              </div>
            </header>

            <Show when={billing()?.subscription}>{(subscription) =>
              <Card class="mb-4 bg-base-100 shadow">
                <CardBody>
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <CardTitle>{subscription().productName}</CardTitle>
                      <p class="text-sm text-base-content/60">
                        {subscription().status} · period ends {new Date(subscription().currentPeriodEnd).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge class={subscription().cancelAtPeriodEnd ? "badge-warning" : "badge-success"}>
                      {subscription().cancelAtPeriodEnd ? "Cancellation pending" : "Active subscription"}
                    </Badge>
                  </div>
                  <div class="card-actions mt-3">
                    <a class="btn btn-primary btn-sm" href="/account/subscription">Manage subscription</a>
                  </div>
                </CardBody>
              </Card>
            }</Show>

            <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Card class="bg-base-100 shadow md:col-span-2">
                <CardBody>
                  <CardTitle>{t('profile.overviewTitle')}</CardTitle>
                  <p class="text-base-content/70">{t('profile.overviewDescription')}</p>

                  <div class="mt-4">
                    <h3 class="text-sm text-base-content/60 mb-2">{t('profile.recentActivityHeader')}</h3>
                    <ul class="space-y-2">
                      <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                        <div>
                          <div class="font-medium">{t('activity.eveningRide')}</div>
                          <div class="text-sm text-base-content/60">{t('activity.eveningRideDetail')}</div>
                        </div>
                        <div class="text-sm font-semibold">{t('activity.eveningRideCalories')}</div>
                      </li>
                      <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                        <div>
                          <div class="font-medium">{t('activity.strengthTraining')}</div>
                          <div class="text-sm text-base-content/60">{t('activity.strengthTrainingDetail')}</div>
                        </div>
                        <div class="text-sm font-semibold">{t('activity.strengthTrainingCalories')}</div>
                      </li>
                    </ul>
                  </div>
                </CardBody>
              </Card>

              <Card class="bg-base-100 shadow">
                <CardBody>
                  <CardTitle>{t('profile.statsTitle')}</CardTitle>
                  <div class="mt-2 grid grid-cols-1 gap-2">
                    <div class="p-3 bg-base-200 rounded-md">
                      <div class="text-sm text-base-content/60">{t('label.steps')}</div>
                      <div class="text-xl font-semibold">8,320</div>
                      <div class="text-xs text-base-content/50">{t('label.today')}</div>
                    </div>
                    <div class="p-3 bg-base-200 rounded-md">
                      <div class="text-sm text-base-content/60">{t('label.calories')}</div>
                      <div class="text-xl font-semibold">1,420 kcal</div>
                      <div class="text-xs text-base-content/50">{t('label.burned')}</div>
                    </div>
                    <div class="p-3 bg-base-200 rounded-md">
                      <div class="text-sm text-base-content/60">{t('label.sleep')}</div>
                      <div class="text-xl font-semibold">7h 12m</div>
                      <div class="text-xs text-base-content/50">{t('label.lastNight')}</div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </section>

            <div class="mt-6 flex justify-center">
              <SignOut onSignOut={handleSignOut} t={t} />
            </div>
          </div>
        </Match>
      </Switch>
    </>
  );
};

export default Profile;
