import { Component, createSignal, onMount } from "solid-js";
import { Input } from "../atoms/Input";
import { Button } from "../atoms/Button";
import { Badge } from "../atoms/Badge";
import { UserList } from "../molecules/UserList";
import { ModeTabs } from "../molecules/ModeTabs";
import { FormRow } from "../molecules/FormRow";
import type { User } from "../molecules/UserItem";

function tauriAvailable() {
  return typeof window !== "undefined" && (!!(window as any).__TAURI__ || typeof (window as any).__TAURI__?.invoke === 'function' || typeof (window as any).__TAURI_INVOKE === 'function');
}

async function tauriInvoke<T>(cmd: string, args?: any): Promise<T> {
  // Prefer the global Tauri bridge if it's present in the WebView (avoids bundling differences).
  // Fall back to dynamic import so the component still works in a browser build.
  try {
    const g = (window as any).__TAURI__;
    if (g && typeof g.invoke === "function") {
      return g.invoke(cmd, args) as Promise<T>;
    }
    // Some Tauri shims expose a top-level invoke function under a slightly different name
    if (typeof (window as any).__TAURI_INVOKE === 'function') {
      return (window as any).__TAURI_INVOKE(cmd, args) as Promise<T>;
    }
  } catch (e) {
    // ignore and fallback to dynamic import
  }

  const tauri = await import("@tauri-apps/api/core");
  return tauri.invoke<T>(cmd, args);
}

export type UsersPanelProps = {
  /**
   * If true, show the Tauri/API mode selector. If omitted, it's shown when Tauri runtime is available.
   * Set to false in web-only apps to hide the control.
   */
  showMode?: boolean;
  /**
   * Optional controlled mode. If provided, UsersPanel will follow this value and call onModeChange when user toggles.
   */
  mode?: 'tauri' | 'api';
  /**
   * Callback invoked when user changes the mode (only used when controlling mode from parent).
   */
  onModeChange?: (m: 'tauri' | 'api') => void;
};

export const UsersPanel: Component<UsersPanelProps> = (props) => {
  const env = typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined;
  const envApiBase = env?.VITE_API_BASE ?? env?.PUBLIC_API_BASE;
  const nodeApiBase = typeof process !== 'undefined' ? process.env?.API_BASE ?? process.env?.PUBLIC_API_BASE : undefined;
  const API_BASE = envApiBase ?? nodeApiBase ?? "http://localhost:3000";
  const [users, setUsers] = createSignal<User[]>([]);
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [error, setError] = createSignal("");
  const showMode = typeof props.showMode === 'boolean' ? props.showMode : tauriAvailable();
  const initialMode: 'tauri' | 'api' = props.mode ?? (showMode ? (tauriAvailable() ? 'tauri' : 'api') : 'api');
  const [internalMode, setInternalMode] = createSignal<'tauri' | 'api'>(initialMode);
  const mode = () => internalMode();

  function handleModeChange(newMode: 'tauri' | 'api') {    
    setInternalMode(newMode);
    props.onModeChange && props.onModeChange(newMode);
    setError("");
    setName("");
    setEmail("");
    setUsers([]);
    setTimeout(() => refresh(), 0);
  }

  async function refresh() {
    try {
      if (mode() === 'tauri') {
        try {
          const data = await tauriInvoke<User[]>("list_users");
          setUsers(data || []);
          return;
        } catch (e) {
          console.error("UsersPanel: tauri list_users failed, falling back to HTTP", e);
        }
      }

      const resp = await fetch(`${API_BASE}/users`, { credentials: "include" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      setUsers(data as any[]);
    } catch (e) {
      console.error("UsersPanel: failed to load users", e);
      setError("Failed to load users");
    }
  }

  async function addUser(e?: Event) {
    if (e) e.preventDefault();
    setError("");
    if (!name().trim() || !email().trim()) {
      setError("Name and email are required");
      return;
    }
    try {
      if (mode() === 'tauri') {
        try {
          await tauriInvoke<User>("add_user", { name: name(), email: email() });
          setName("");
          setEmail("");
          await refresh();
          return;
        } catch (e) {
          console.error("UsersPanel: tauri add_user failed, falling back to HTTP", e);
        }
      }

      const res = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name(), email: email() }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("API error");
      setName("");
      setEmail("");
      await refresh();
    } catch (e) {
      console.error("UsersPanel: failed to add user", e);
      setError("Failed to add user");
    }
  }

  async function deleteUser(id: string) {
    try {
      if (mode() === 'tauri') {
        try {
          await tauriInvoke<boolean>("delete_user", { id });
          await refresh();
          return;
        } catch (e) {
          console.error("UsersPanel: tauri delete_user failed, falling back to HTTP", e);
        }
      }

      const res = await fetch(`${API_BASE}/users/${id}`, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("API error");
      await refresh();
    } catch (e) {
      console.error("UsersPanel: failed to delete user", e);
      setError("Failed to delete user");
      if (!(tauriAvailable() && mode() === 'tauri')) {
        console.warn("Delete failed - this may be a CORS restriction on the API. See server CORS settings or run a proxy.");
      }
    }
  }

  onMount(() => refresh());

  return (
    <div>
      {/* Mode selector (tauri vs http) */}
      {showMode && (
        <ModeTabs mode={mode()} onChange={handleModeChange} tauriAvailable={tauriAvailable()} />
      )}

      {/* Main content */}
      <div class="max-w-2xl mx-auto">
        <div class="card bg-base-100 shadow-xl mb-6">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <h2 class="card-title">Add User</h2>
              <Badge>{users().length} users</Badge>
            </div>

            <form class="grid grid-cols-1 gap-4 mt-2" onSubmit={addUser}>
              <FormRow label="Name" required>
                <Input value={name()} onInput={e => setName((e.target as HTMLInputElement).value)} placeholder="Full name" />
              </FormRow>

              <FormRow label="Email" required>
                <Input value={email()} onInput={e => setEmail((e.target as HTMLInputElement).value)} placeholder="you@example.com" type="email" />
              </FormRow>

              <div class="flex justify-end">
                <Button type="submit" class="btn-primary">Add User</Button>
              </div>
            </form>

            {error() && <div class="alert alert-error mt-4"><span>{error()}</span></div>}
          </div>
        </div>

        <div class="card bg-base-100 shadow-xl">
          <div class="card-body">
            <div class="flex items-center justify-between mb-2">
              <h2 class="card-title">User List</h2>
              <div class="text-sm text-base-content/60">Mode: <strong class="ml-1">{mode() === 'tauri' ? 'Tauri' : 'HTTP'}</strong></div>
            </div>

            <UserList users={users()} onDelete={deleteUser} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UsersPanel;
