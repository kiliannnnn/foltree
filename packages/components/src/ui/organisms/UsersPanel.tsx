import { Component, createSignal, onMount, JSX, createMemo } from "solid-js";
import { isTauri, tauriInvoke } from "core";

// Minimal local UI pieces (inlined to avoid cross-imports)
export type User = {
  id: string;
  name: string;
  email: string;
};

type InputProps = JSX.InputHTMLAttributes<HTMLInputElement> & { value?: string };
const Input: Component<any> = (props) => {
  return <input {...props} class={props.class ?? "input input-bordered w-full"} />;
};

const Button: Component<any> = (props) => {
  return (
    <button {...props} class={props.class ?? "btn"}>
      {props.children}
    </button>
  );
};

const Badge: Component<any> = (props) => (
  <span class={"badge " + (props.class ?? "")}>{props.children}</span>
);

const FormRow: Component<any> = (props) => (
  <label class="flex flex-col">
    {props.label && (
      <span class="label-text text-sm mb-1">
        {props.label} {props.required && <span class="text-error">*</span>}
      </span>
    )}
    {props.children}
  </label>
);

const ModeTabs: Component<any> = (props) => {
  const set = (m: "tauri" | "api") => props.onChange && props.onChange(m);
  return (
    <div class="btn-group mb-4">
      <button class={(props.mode === "tauri" ? "btn-active " : "") + "btn"} onClick={() => set("tauri")}>Tauri</button>
      <button class={(props.mode === "api" ? "btn-active " : "") + "btn"} onClick={() => set("api")}>HTTP</button>
    </div>
  );
};

const normalizeUser = (u: any): User | null => {
  if (!u) return null;
  const id = u.id ?? u._id;
  const name = u.name ?? u._name;
  const email = u.email ?? u._email;
  if (!id && !name && !email) return null;
  return { id: id ?? '', name: name ?? '', email: email ?? '' };
};

const UserList: Component<any> = (props) => {
  const resolved = createMemo<User[]>(() => {
    const raw = typeof props.users === 'function' ? props.users() : props.users;
    if (!Array.isArray(raw)) return [];
    return (raw as any[]).map(normalizeUser).filter(Boolean) as User[];
  });

  const hasUsers = () => resolved().length > 0;
  return (
    <div class="space-y-2">
      {!hasUsers() ? (
        <div class="text-sm text-base-content/60">No users</div>
      ) : (
        <div class="list bg-base-100 rounded-lg border border-base-200 divide-y divide-base-200">
          {resolved().map((u: User) => (
            <div class="list-row items-center gap-3 py-3 px-3">
              <div class="list-col-grow min-w-0">
                <div class="font-medium truncate">{u?.name || '(no name)'}</div>
                <div class="text-sm text-base-content/60 truncate">{u?.email || '—'}</div>
              </div>
              <div class="flex items-center gap-2">
                <button class="btn btn-ghost btn-sm" onClick={() => props.onDelete && props.onDelete(u.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export type UsersPanelProps = {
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
  const showMode = isTauri();
  const initialMode: 'tauri' | 'api' = props.mode ?? (isTauri() ? 'tauri' : 'api');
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
      setUsers((data as any[]).map(normalizeUser).filter(Boolean) as User[]);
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
      if (!(isTauri() && mode() === 'tauri')) {
        console.warn("Delete failed - this may be a CORS restriction on the API. See server CORS settings or run a proxy.");
      }
    }
  }

  onMount(() => refresh());

  return (
    <div>
      {/* Mode selector (tauri vs http) */}
      {showMode && (
        <ModeTabs mode={mode()} onChange={handleModeChange} />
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
                <Input value={name()} onInput={(e: Event) => setName((e.target as HTMLInputElement).value)} placeholder="Full name" />
              </FormRow>

              <FormRow label="Email" required>
                <Input value={email()} onInput={(e: Event) => setEmail((e.target as HTMLInputElement).value)} placeholder="you@example.com" type="email" />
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
