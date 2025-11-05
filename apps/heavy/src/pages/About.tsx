import { Component } from "solid-js";

export const About: Component = () => {
  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">About</h1>
      <div class="card bg-base-100 shadow p-4">
        <p class="text-base-content/70">Galaxy is a minimal template showing how to wire a Tauri app with Solid, Tailwind and reusable components. Use it as a starting point for desktop apps.</p>
      </div>
    </div>
  );
};

export default About;
