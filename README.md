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
| ✔️ | Rich text editor |
| ❌ | Changing shortcuts |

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
<summary>macOS (not yet supported)</summary>

	~/Library/Application Support/com.lumine.notespace/

</details>

## Usage

### General info
- Notes can be added via + button on the bottom right corner
- Notes can be removed via X on the notes themselves - YOU CANNOT UNDO THIS ACTION!!!
- Notes can be dragged around by the handle at the top
- You can change the color of notes using the settings cogwheel icon on each note 

### Shorcuts
- Review shortcuts settings at any time (bottom left / tray icon -> Settings)
- Show/hide window: <kbd>ctrl+alt+n</kbd>
- Fullscreen: <kbd>ctrl+alt+f</kbd>§

## Notice for Linux users
On Linux with the proprietary NVIDIA driver, dragging notes can stutter and the
note may end up slightly off from where the cursor released it. This was
reproduced on both Wayland and X11.

The WebKitGTK DMABUF renderer is a suspect, but disabling it
(`WEBKIT_DISABLE_DMABUF_RENDERER=1`) causes major rendering glitches, so it's
not recommended. Other launch options (`__NV_DISABLE_EXPLICIT_SYNC=1`) didn't
help.

Windows is unaffected. There is no fix yet; this will be revisited when
WebKitGTK, the NVIDIA driver, or Tauri changes, or if a fix is found.

## Running Locally

Prerequisites: Node.js, Rust (`cargo`), and the Tauri CLI prerequisites for your platform.

```bash
npm install
npm run tauri dev