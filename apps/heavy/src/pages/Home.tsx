import { Component } from "solid-js";
import { Card, CardBody, CardTitle } from "components";
import { RadialProgress } from "components";
import { Progress } from "components";

export const Home: Component = () => {
  return (
    <div>
      <header class="mb-6">
        <h1 class="text-3xl font-bold">Good morning — Athlete</h1>
        <p class="text-base-content/60">Here's your progress and quick actions for today.</p>
      </header>

      <section class="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:grid-rows-2">
        {/* Large overview */}
        <Card class="col-span-1 lg:col-span-2 lg:row-span-2 bg-base-100 shadow-lg">
          <CardBody class="flex flex-col gap-6 p-6">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-2xl font-semibold">Weekly Summary</h2>
                <p class="text-base-content/60">Keep the streak going — 4 workouts this week</p>
              </div>

              <div class="flex items-center gap-6">
                <RadialProgress value={72} size="5.5rem" thickness="12%">72%</RadialProgress>
              </div>
            </div>

            <div>
              <div class="flex items-center justify-between mb-2">
                <div class="text-sm text-base-content/60">Weekly goal</div>
                <div class="text-sm font-semibold">3 / 5 workouts</div>
              </div>
              <Progress value={60} max={100} class="progress-lg progress-primary" />
            </div>

            <div class="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">Calories</div>
                <div class="text-xl font-bold">1,420 kcal</div>
              </div>
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">Steps</div>
                <div class="text-xl font-bold">8,320</div>
              </div>
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">Sleep</div>
                <div class="text-xl font-bold">7h 12m</div>
              </div>
              <div class="p-3 bg-base-200 rounded-lg">
                <div class="text-sm text-base-content/60">Active min</div>
                <div class="text-xl font-bold">42</div>
              </div>
            </div>
          </CardBody>
        </Card>

        {/* Small stat cards */}
        <Card class="bg-base-100 shadow">
          <CardBody class="p-4">
            <CardTitle>Next workout</CardTitle>
            <div class="text-sm text-base-content/60 mb-2">Full body — 30 min</div>
            <div class="flex items-center gap-3">
              <button class="btn btn-primary btn-sm">Start</button>
              <button class="btn btn-ghost btn-sm">Schedule</button>
            </div>
          </CardBody>
        </Card>

        <Card class="bg-base-100 shadow">
          <CardBody class="p-4">
            <CardTitle>Weekly target</CardTitle>
            <div class="text-sm text-base-content/60 mb-2">Consistency is key</div>
            <Progress value={40} max={100} class="progress-sm progress-accent" />
          </CardBody>
        </Card>

        {/* Recent workouts / activity */}
        <Card class="col-span-1 lg:col-span-3 bg-base-100 shadow">
          <CardBody>
            <CardTitle>Recent activity</CardTitle>
            <ul class="mt-4 space-y-3">
              <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                <div>
                  <div class="font-medium">Morning Run</div>
                  <div class="text-sm text-base-content/60">5.2 km — 28 min</div>
                </div>
                <div class="text-sm font-semibold">🔥 340 kcal</div>
              </li>
              <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                <div>
                  <div class="font-medium">HIIT Session</div>
                  <div class="text-sm text-base-content/60">20 min</div>
                </div>
                <div class="text-sm font-semibold">🔥 260 kcal</div>
              </li>
              <li class="flex items-center justify-between p-3 bg-base-200 rounded-md">
                <div>
                  <div class="font-medium">Yoga</div>
                  <div class="text-sm text-base-content/60">45 min — Relaxing stretch</div>
                </div>
                <div class="text-sm font-semibold">✨ Recovery</div>
              </li>
            </ul>
          </CardBody>
        </Card>
      </section>
    </div>
  );
};

export default Home;
