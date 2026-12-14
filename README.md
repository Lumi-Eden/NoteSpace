# NoteSpace

**NoteSpace** is a local-first sticky notes app built with TypeScript and Rust using Tauri + Vite (React + Tailwind CSS). It started as a project to learn the stack, build something I would actually use, and have fun making.

## Features

| Status | Feature |
| :-: | --- |
| ✔️ | Create and delete notes |
| ✔️ | Edit note content, color presets, and size |
| ✔️ | Drag and move notes around the canvas |
| ✔️ | Save and load notes locally |
| ✔️ | Fullscreen mode |
| ✔️ | Transparent background / overlay effect |
| ✔️ | System tray integration |
| ✔️ | Global keyboard shortcut to show/hide |
| ❌ | Changing shortcuts |
| ❌ | Changing fonts |

## Note Data Storage

Notes are stored locally in your OS app data directory (`notes.json`) rather than inside the project source folder:

<details>
<summary>Windows</summary>

	C:\Users\<You>\AppData\Roaming\com.lumine.notespace\

</details>

<details>
<summary>Linux</summary>

	 ~/.local/share/com.lumine.notespace/

</details>

<details>
<summary>macOS</summary>

	~/Library/Application Support/com.lumine.notespace/

</details>

## Running Locally

Prerequisites: Node.js, Rust (`cargo`), and the Tauri CLI prerequisites for your platform.

```bash
npm install
npm run tauri dev