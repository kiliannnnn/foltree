import { createSignal } from "solid-js";
import { loadUsers, saveUsers } from "galaxy-core/src/stores/userStore";
import { User } from 'galaxy-core/src/classes/User';
import "./App.css";

function App() {
  const [users, setUsers] = createSignal<User[]>([]);
  const [name, setName] = createSignal("");
  const [email, setEmail] = createSignal("");
  const [error, setError] = createSignal("");

  function refreshUsers() {
    try {
      setUsers(loadUsers().filter(u => !u.isDeleted()));
    } catch (e) {
      setError("Failed to load users");
    }
  }

  function addUser(e: Event) {
    e.preventDefault();
    try {
      if (!name() || !email()) {
        setError("Name and email required");
        return;
      }
      const newUser = new User(name(), email());
      const allUsers = loadUsers();
      allUsers.push(newUser);
      saveUsers(allUsers);
      setName("");
      setEmail("");
      setError("");
      refreshUsers();
    } catch (e) {
      setError("Failed to add user");
    }
  }

  function deleteUser(id: string) {
    try {
      const allUsers = loadUsers();
      const user = allUsers.find(u => u.id === id);
      if (user) {
        user.delete();
        saveUsers(allUsers);
        refreshUsers();
      }
    } catch (e) {
      setError("Failed to delete user");
    }
  }

  // Initial load
  if (users().length === 0) refreshUsers();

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
