import { Component, createSignal } from "solid-js";
import { Card, CardBody, CardTitle, Toggle, Input, Select, Button, Checkbox, Range, Progress } from "components";

export const Settings: Component = () => {
  const [darkMode, setDarkMode] = createSignal(false);
  const [autoSync, setAutoSync] = createSignal(true);
  const [displayName, setDisplayName] = createSignal("Athlete");
  const [units, setUnits] = createSignal("metric");
  const [dailyGoal, setDailyGoal] = createSignal(8000);
  const [saved, setSaved] = createSignal(false);

  function save() {
    // pretend to persist
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">Settings</h1>

      <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle class="mb-2">Appearance</CardTitle>
            <div class="flex items-center justify-between mb-3">
              <div>
                <div class="font-medium">Dark mode</div>
                <div class="text-sm text-base-content/60">Use a dark theme to reduce eye strain.</div>
              </div>
              <div>
                <Toggle checked={darkMode()} onChange={(e: any) => setDarkMode(e.target?.checked ?? !darkMode())} />
              </div>
            </div>

            <div class="flex items-center justify-between">
              <div>
                <div class="font-medium">Compact UI</div>
                <div class="text-sm text-base-content/60">Reduce paddings for a dense view.</div>
              </div>
              <div>
                <Checkbox checked={false} />
              </div>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow">
          <CardBody>
            <CardTitle class="mb-2">Account</CardTitle>
            <div class="grid gap-3">
              <Input class="input input-bordered w-full" placeholder="Display name" value={displayName()} onInput={(e) => setDisplayName((e.target as HTMLInputElement).value)} />
              <Select class="w-full" value={units()} onInput={(e) => setUnits((e.target as HTMLSelectElement).value as any)}>
                <option value="metric">Metric (km, kg)</option>
                <option value="imperial">Imperial (mi, lb)</option>
              </Select>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow md:col-span-2">
          <CardBody>
            <CardTitle class="mb-2">Tracking</CardTitle>
            <div class="grid gap-4">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <div>
                    <div class="font-medium">Daily step goal</div>
                    <div class="text-sm text-base-content/60">Adjust your daily target.</div>
                  </div>
                  <div class="font-semibold">{dailyGoal()} steps</div>
                </div>
                <Range min={1000} max={20000} value={dailyGoal()} onInput={(e: any) => setDailyGoal(Number(e.target.value))} />
              </div>

              <div>
                <div class="flex items-center justify-between mb-2">
                  <div class="font-medium">Sync progress</div>
                  <div class="text-sm text-base-content/60">{autoSync() ? 'Auto' : 'Manual'}</div>
                </div>
                <Progress value={autoSync() ? 100 : 20} class="progress-sm" />
                <div class="mt-2">
                  <Toggle checked={autoSync()} onChange={(e:any)=> setAutoSync(e.target?.checked ?? !autoSync())} />
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div class="mt-6 flex items-center gap-3">
        <Button class="btn btn-primary" onClick={save}>Save changes</Button>
        <Button class="btn btn-ghost" onClick={() => { setDisplayName('Athlete'); setUnits('metric'); setDailyGoal(8000); }}>Reset</Button>
        {saved() && <div class="text-sm text-success">Saved ✓</div>}
      </div>
    </div>
  );
};

export default Settings;
