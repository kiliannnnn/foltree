import { createSignal, onMount } from "solid-js";
import { invoke } from '@tauri-apps/api/core';
import { User } from 'galaxy-types';
import "./App.css";

function App() {
  const [users, setUsers] = createSignal<User[]>([]);
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [error, setError] = createSignal("");
  const [mode, setMode] = createSignal<'tauri' | 'api'>("tauri");
  const API_BASE = "http://localhost:3000";

  async function refreshUsers() {
    if (mode() === "tauri") {
      try {
        const result = await invoke<User[]>("list_users", { includeDeleted: false });
        setUsers(result);
      } catch (e) {
        setError("Failed to load users");
      }
    } else if (mode() === "api") {
      try {
        const res = await fetch(`${API_BASE}/users`);
        if (!res.ok) throw new Error("API error");
        const data = await res.json();
        setUsers(data.filter((u: any) => !u.deleted));
      } catch (e) {
        setError("Failed to load users from API");
      }
    }
  }

  async function addUser(e: Event) {
    e.preventDefault();
    if (!name() || !email()) {
      setError("Name and email required");
      return;
    }
    if (mode() === "tauri") {
      try {
        await invoke("add_user", { name: name(), email: email() });
        setName("");
        setEmail("");
        setError("");
        refreshUsers();
      } catch (e) {
        setError("Failed to add user");
      }
    } else if (mode() === "api") {
      try {
        const res = await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name(), email: email() })
        });
        if (!res.ok) throw new Error("API error");
        setName("");
        setEmail("");
        setError("");
        refreshUsers();
      } catch (e) {
        setError("Failed to add user via API");
      }
    }
  }

  async function deleteUser(id: string) {
    if (mode() === "tauri") {
      try {
        await invoke("delete_user", { id });
        refreshUsers();
      } catch (e) {
        setError("Failed to delete user");
      }
    } else if (mode() === "api") {
      try {
        const res = await fetch(`${API_BASE}/users/${id}`, { method: "DELETE" });
        if (!res.ok) throw new Error("API error");
        refreshUsers();
      } catch (e) {
        setError("Failed to delete user via API");
      }
    }
  }


  // Initial load and refresh on mode change
  onMount(() => {
    refreshUsers();
  });

  // Watch mode changes
  function handleModeChange(newMode: 'tauri' | 'api') {
    setMode(newMode);
    setError("");
    setName("");
    setEmail("");
    setUsers([]);
    setTimeout(() => refreshUsers(), 0);
  }

  return (
    <main class="container">
      <h1>Galaxy Users (Tauri + Solid)</h1>
      <div style={{ 'margin-bottom': '1em' }}>
        <button
          onClick={() => handleModeChange('tauri')}
          style={{
            'font-weight': mode() === 'tauri' ? 'bold' : 'normal',
            'margin-right': '0.5em',
          }}
        >
          Tauri API
        </button>
        <button
          onClick={() => handleModeChange('api')}
          style={{ 'font-weight': mode() === 'api' ? 'bold' : 'normal' }}
        >
          HTTP API
        </button>
      </div>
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
