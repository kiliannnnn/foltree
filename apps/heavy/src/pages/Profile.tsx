import { Component, createSignal } from "solid-js";

export const Profile: Component = () => {
  const [name] = createSignal("Kilian Example");
  const [email] = createSignal("you@example.com");

  return (
    <div>
      <h1 class="text-2xl font-bold mb-4">Profile</h1>
      <div class="card bg-base-100 shadow p-4">
        <div class="grid grid-cols-1 gap-2">
          <div><strong>Name:</strong> {name()}</div>
          <div><strong>Email:</strong> {email()}</div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
