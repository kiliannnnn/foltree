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
  
  async function addUser(e: Event) {
    e.preventDefault();
    setError("");
    if (!name().trim() || !email().trim()) {
      setError("Name and email are required");
      return;
    }
    if (mode() === "tauri") {
      try {
        await invoke("add_user", { name: name(), email: email() });
        setName("");
        setEmail("");
        refreshUsers();
      } catch (e) {
        setError("Failed to add user via Tauri");
      }
    } else if (mode() === "api") {
      try {
        const res = await fetch(`${API_BASE}/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: name(), email: email() }),
        });
        if (!res.ok) throw new Error("API error");
        setName("");
        setEmail("");
        refreshUsers();
      } catch (e) {
        setError("Failed to add user via API");
      }
    }
  }
  
  onMount(() => {
    refreshUsers();
  });
  
  function handleModeChange(newMode: 'tauri' | 'api') {
    setMode(newMode);
    setError("");
    setName("");
    setEmail("");
    setUsers([]);
    setTimeout(() => refreshUsers(), 0);
  }
  
  return (
    <div class="min-h-screen bg-base-200">
      {/* Navbar */}
      <div class="navbar bg-base-100 shadow mb-8">
      <div class="flex-1">
        <a class="btn btn-ghost text-xl">Galaxy Users</a>
      </div>
      <div class="flex-none">
        <label class="swap swap-rotate">
          <input type="checkbox" class="theme-controller" value="light" />
          <svg class="swap-off h-10 w-10 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,4.93,6.34Zm12,.29a1,1,0,0,0,.7-.29l.71-.71a1,1,0,1,0-1.41-1.41L17,5.64a1,1,0,0,0,0,1.41A1,1,0,0,0,17.66,7.34ZM21,11H20a1,1,0,0,0,0,2h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V20A1,1,0,0,0,12,19ZM18.36,17A1,1,0,0,0,17,18.36l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM12,6.5A5.5,5.5,0,1,0,17.5,12,5.51,5.51,0,0,0,12,6.5Zm0,9A3.5,3.5,0,1,1,15.5,12,3.5,3.5,0,0,1,12,15.5Z" />
          </svg>
          <svg class="swap-on h-10 w-10 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,22,14.05,1,1,0,0,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z" />
          </svg>
        </label>
      </div>
    </div>
    
    {/* Tabs for mode switching */}
    <div class="flex justify-center mb-6">
      <div role="tablist" class="tabs tabs-boxed">
        <a role="tab" class={`tab${mode() === 'tauri' ? ' tab-active' : ''}`} onClick={() => handleModeChange('tauri')}>Tauri API</a>
        <a role="tab" class={`tab${mode() === 'api' ? ' tab-active' : ''}`} onClick={() => handleModeChange('api')}>HTTP API</a>
      </div>
    </div>
    
    {/* Main content */}
    <div class="max-w-2xl mx-auto">
      <div class="card bg-base-100 shadow-xl mb-8">
        <div class="card-body">
          <h2 class="card-title">Add User</h2>
          <form class="flex flex-col gap-4" onSubmit={addUser}>
            <input
              class="input input-bordered"
              value={name()}
              onInput={e => setName(e.currentTarget.value)}
              placeholder="Name"
            />
            <input
              class="input input-bordered"
              value={email()}
              onInput={e => setEmail(e.currentTarget.value)}
              placeholder="Email"
            />
            <button class="btn btn-primary" type="submit">Add User</button>
          </form>
          {error() && <div class="alert alert-error mt-4"><span>{error()}</span></div>}
        </div>
      </div>
        
      <div class="card bg-base-100 shadow-xl">
        <div class="card-body">
          <h2 class="card-title">User List</h2>
          {users().length === 0 ? (
            <div class="text-center text-base-content/60 py-8">No users found.</div>
          ) : (
            <ul class="divide-y divide-base-200">
            {users().map(u => (
              <li class="flex items-center justify-between py-3">
                <div>
                  <span class="font-semibold text-base-content">{u.name}</span>
                  <span class="ml-2 text-base-content/60">({u.email})</span>
                </div>
                <button class="btn btn-sm btn-error btn-outline" onClick={() => deleteUser(u.id)}>
                Delete
                </button>
              </li>
            ))}
            </ul>
          )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
