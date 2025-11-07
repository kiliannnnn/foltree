import { Component } from "solid-js";
import { Card, CardBody, CardTitle, Avatar, Badge, Button } from "components";

export const About: Component = () => {
  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">About</h1>

      <div class="grid gap-4 md:grid-cols-3">
        <Card class="bg-base-100 shadow col-span-1">
          <CardBody class="items-center text-center">
            <Avatar class="w-24 h-24 mb-3" />
            <h2 class="text-lg font-semibold">Galaxy</h2>
            <p class="text-sm text-base-content/70 mt-2">A modern, fitness-inspired Tauri starter built with Solid, Tailwind and a reusable component library.</p>

            <div class="mt-3 flex gap-2">
              <Badge class="badge-primary">Open Source</Badge>
              <Badge class="badge-accent">Tauri</Badge>
            </div>

            <Button class="btn-sm btn-primary mt-4">Get started</Button>
          </CardBody>
        </Card>

        <div class="md:col-span-2 grid gap-4">
          <Card class="bg-base-100 shadow">
            <CardBody>
              <CardTitle>Mission</CardTitle>
              <p class="text-base-content/70">Build beautiful, responsive desktop apps that feel native and keep the user motivated — perfect for fitness and wellbeing tools. Reusable components make it fast to prototype and iterate.</p>
            </CardBody>
          </Card>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card class="bg-base-100 shadow">
              <CardBody>
                <CardTitle>Features</CardTitle>
                <ul class="mt-2 space-y-2 text-sm text-base-content/70">
                  <li>• Solid + TypeScript for fast UI updates</li>
                  <li>• Tailwind + DaisyUI for quick theming</li>
                  <li>• Shared UI library for consistent patterns</li>
                </ul>
              </CardBody>
            </Card>

            <Card class="bg-base-100 shadow">
              <CardBody>
                <CardTitle>Contributors</CardTitle>
                <div class="flex items-center gap-2 mt-2">
                  <Avatar class="w-8 h-8" />
                  <Avatar class="w-8 h-8" />
                  <Avatar class="w-8 h-8" />
                  <span class="text-sm text-base-content/70">...and you</span>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
