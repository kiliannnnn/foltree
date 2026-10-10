import { User } from "../classes/User.js";
import * as fs from "fs";
import * as path from "path";

function getDataFilePath() {
  // Use OS-specific config dir
  const home = process.env.HOME || process.env.USERPROFILE;
  let baseDir = '';
  if (process.platform === 'win32') {
    baseDir = process.env.APPDATA || path.join(home || '', 'AppData', 'Roaming');
  } else if (process.platform === 'darwin') {
    baseDir = path.join(home || '', 'Library', 'Application Support');
  } else {
    baseDir = process.env.XDG_CONFIG_HOME || path.join(home || '', '.config');
  }
  return path.join(baseDir, 'foltree', 'users.json');
}

function ensureDataFile() {
  const file = getDataFilePath();
  if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, "[]");
  }
}

export function loadUsers(): User[] {
  ensureDataFile();
  const file = getDataFilePath();
  const raw = fs.readFileSync(file, "utf-8");
  const arr = JSON.parse(raw);
  return arr.map((u: any) => new User(u._name || u.name, u._email || u.email, u._id || u.id));
}

export function saveUsers(users: User[]) {
  ensureDataFile();
  const file = getDataFilePath();
  const arr = users.map(u => ({
    _id: u.id,
    _name: u.name,
    _email: u.email,
  }));
  fs.writeFileSync(file, JSON.stringify(arr, null, 2));
}
