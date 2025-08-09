import { Command } from "commander";
import { loadUsers, saveUsers } from "galaxy-core";
import { User } from "galaxy-core";

const userCommand = new Command("user").description("Manage users");

userCommand
  .command("add")
  .description("Add a new user")
  .requiredOption("-n, --name <name>", "User name")
  .requiredOption("-e, --email <email>", "User email")
  .action((opts) => {
    const users = loadUsers();
    const user = new User(opts.name, opts.email);
    users.push(user);
    saveUsers(users);
    console.log("User added:", user);
  });

userCommand
  .command("list")
  .description("List all users")
  .action(() => {
    const users = loadUsers();
    if (users.length === 0) return console.log("No users found.");
    users.forEach((u) => {
      console.log(`ID: ${u.id}, Name: ${u.name}, Email: ${u.email}, Deleted: ${u.isDeleted()}`);
    });
  });

userCommand
  .command("update")
  .description("Update a user")
  .requiredOption("-i, --id <id>", "User ID")
  .option("-n, --name <name>", "New name")
  .option("-e, --email <email>", "New email")
  .action((opts) => {
    const users = loadUsers();
    const user = users.find((u) => u.id === opts.id);
    if (!user) return console.error("User not found");
    if (opts.name) user.name = opts.name;
    if (opts.email) user.email = opts.email;
    saveUsers(users);
    console.log("User updated:", user);
  });

userCommand
  .command("delete")
  .description("Delete a user")
  .requiredOption("-i, --id <id>", "User ID")
  .action((opts) => {
    const users = loadUsers();
    const user = users.find((u) => u.id === opts.id);
    if (!user) return console.error("User not found");
    user.delete();
    saveUsers(users);
    console.log("User deleted:", user);
  });

export default userCommand;
