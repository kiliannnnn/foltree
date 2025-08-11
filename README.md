# 🌌 Galaxy Monorepo

> 🚀 **Galaxy** is a modern, batteries-included monorepo template for launching your next project—fast! Designed to be the foundation for a wide range of apps, Galaxy provides a unified, scalable structure and a powerful tech stack out of the box.

---

## ⚙️ Requirements
[See Tauri requirements based on platforms](https://tauri.app/start/prerequisites/)

- **Node.js** v18+ and **npm** (for all apps and packages)
- **rustc** v1.82+ (required to build the GUI app with Tauri)
- **WiX** (for building Windows installers)
    ``` cli
    winget install WiXToolset.WiXToolset
    ```
- **Supabase** credentials (for the Web app):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
- (You may need additional tools depending on your platform, e.g., build tools for Tauri)

---

## 🗂️ Project Structure

```
.
├── apps/
│   ├── galaxy-api/      # ⚡ Fastify API backend (TypeScript)
│   ├── galaxy-gui/      # 🖥️ Desktop GUI (Tauri + Solid + Tailwind + DaisyUI)
│   └── galaxy-web/      # 🌐 Web frontend (Astro + Solid + Tailwind + DaisyUI + Supabase)
├── packages/
│   ├── galaxy-cli/      # 💻 CLI tool (Node.js)
│   ├── galaxy-core/     # 🧠 Core business logic (shared)
│   └── galaxy-types/    # 📝 Shared TypeScript types
├── package.json         # Monorepo root config
├── tsconfig.base.json   # Shared TypeScript config
```

---

## 📦 Apps & Packages

### **galaxy-api**
- ⚡ Fast, typed REST API using Fastify
- Written in TypeScript
- [ ] Will connect to a shared database (future)

### **galaxy-gui**
- 🖥️ Desktop app powered by Tauri
- Uses SolidJS, TailwindCSS, DaisyUI
- Super fast, cross-platform, native feel
- [x] User management example implemented
- [ ] Database connection (future)

### **galaxy-web**
- 🌐 Web frontend built with Astro
- Uses SolidJS, TailwindCSS, DaisyUI, Supabase
- Features: authentication, i18n, themes, icons, protected routes, and more
- [ ] User management example (to be finished)

### **galaxy-cli**
- 💻 Command-line tool for automation and scripting
- Built with Node.js, Commander
- [x] User management example implemented
- [ ] Database connection (future)

### **galaxy-core**
- 🧠 Shared business logic and utilities
- Used by API, CLI, and GUI
- [x] User management logic implemented

### **galaxy-types**
- 📝 Shared TypeScript types and interfaces
- Ensures type safety across all apps/packages

---

## 🛠️ Tech Stack

- **TypeScript** everywhere
- **SolidJS** for UI (GUI & Web)
- **Tauri** for desktop
- **Astro** for web
- **TailwindCSS** & **DaisyUI** for styling
- **Supabase** for database (web)
- **Fastify** for API
- **Commander** for CLI

---

## ⚡ Getting Started

1. **Install dependencies** (from the root):
    ```sh
    npm install
    ```
2. **Build all packages**:
    ```sh
    npm run build
    ```
3. **Run apps** (from the root or respective app folder):
    - API: `npm run dev --workspace=apps/galaxy-api`
    - GUI: `npm run dev --workspace=apps/galaxy-gui`
    - Web: `npm run dev --workspace=apps/galaxy-web`

---

## 🚧 Future Improvements

- [ ] **Unified Database**: Connect API, GUI, and CLI to the same database for seamless data flow
- [ ] **User Management Example**: Complete the working example in the web app (already in API, CLI, GUI, and core)
- [ ] **More Examples**: Add more real-world use cases and templates
- [ ] **Better Docs**: Expand documentation for each app/package

---

## 📖 More Info

- Explore the code for examples, especially user management
- Designed for easy extension and customization

---

## 🪐 License

MIT
