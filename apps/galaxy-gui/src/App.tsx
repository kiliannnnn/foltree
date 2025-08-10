import { createSignal, onMount } from "solid-js";
import { invoke } from '@tauri-apps/api/core';
import "./App.css";

type User = {
  id: string;
  name: string;
  email: string;
  deleted: boolean;
};

function App() {
  const [users, setUsers] = createSignal<User[]>([]);
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [error, setError] = createSignal("");


  async function refreshUsers() {
    try {
      const result = await invoke<User[]>("list_users", { includeDeleted: false });
      setUsers(result);
    } catch (e) {
      setError("Failed to load users");
    }
  }

  async function addUser(e: Event) {
    e.preventDefault();
    try {
      if (!name() || !email()) {
        setError("Name and email required");
        return;
      }
      await invoke("add_user", { name: name(), email: email() });
      setName("");
      setEmail("");
      setError("");
      refreshUsers();
    } catch (e) {
      setError("Failed to add user");
    }
  }

  async function deleteUser(id: string) {
    try {
      await invoke("delete_user", { id });
      refreshUsers();
    } catch (e) {
      setError("Failed to delete user");
    }
  }


  // Initial load
  onMount(() => {
    refreshUsers();
  });

  return (
    <main class="container">
      <h1>Galaxy Users (Tauri + Solid)</h1>
      <form class="row" onSubmit={addUser}>
        <input
          value={name()}
          onInput={e => setName(e.currentTarget.value)}
          placeholder="Name"
        />
        <input
          value={email()}
          onInput={e => setEmail(e.currentTarget.value)}
          placeholder="Email"
        />
        <button type="submit">Add User</button>
      </form>
      {error() && <p style={{ color: 'red' }}>{error()}</p>}
      <ul>
        {users().map(u => (
          <li>
            {u.name} ({u.email})
            <button onClick={() => deleteUser(u.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App;
