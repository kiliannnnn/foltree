import { Component } from "solid-js";
import { UsersPanel } from "components";

export const Home: Component = () => {
  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">Welcome to Galaxy</h1>
      <p class="mb-6 text-base-content/70">A small Tauri template with SolidJS and Tailwind — manage users, explore pages, and adapt the template.</p>

      <section>
        <h2 class="text-xl font-semibold mb-2">Users</h2>
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <UsersPanel />
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
