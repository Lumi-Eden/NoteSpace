import settingsImg from "./assets/cogwheel.svg"
import "./App.css";
import { invoke } from "@tauri-apps/api/core";
import { useState, useEffect } from "react";

import Note from "./components/Note";
import { listen } from "@tauri-apps/api/event";
import SettingsMenu from "./components/SettingsMenu";

interface Position {
  x: number,
  y: number
}

interface Size {
  width: number,
  height: number
}

interface Note {
  id: string,
  noteContent: string,
  color: string,
  position: Position,
  size: Size
}

const saveTimers: Record<string, ReturnType<typeof setTimeout>> = {};

function App() {

  // Settings menu toggle
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Listener for setting toggle
  useEffect(() => {
    // Will hold Tauri's cleanup function once listen() finishes registering
    let unlisten: (() => void) | undefined;
    // Tracks whether this effect instance is still mounted
    let active = true;

    // Listen to the "toggle-settings" event emitted from Rust
    listen<boolean>("toggle-settings", (e) => {
      // Only update React state if this component instance is still mounted
      if (active) {
        setIsSettingsOpen(e.payload);
      }
    }).then((fn) => {
      // "fn" - Tauri's unlisten function that detaches this listener
      if (active) {
        unlisten = fn;
      } else {
        // Already unmounted while listen() was still setting up: detach immediately
        fn();
      }
    });

    // Runs when the component unmounts (or re-runs in React Strict Mode)
    return () => {
      active = false;
      // Detach the listener if it already finished registering (`?.` skips if undefined)
      unlisten?.();
    };
  }, []);

  // State containing notes
  const [notes, setNotes] = useState<Note[]>([]);
  
  useEffect(() => {
    invoke<Note[]>("load_notes")
        .then((loadedNotes) => setNotes(loadedNotes))
        .catch((err) => console.error("Failed to load notes:", err));
  }, []);

  const handleXClick = async (id: string) => {
    console.log(`Attempting to delete note with id ${id}...`);
    await invoke<Note[]>("handle_note_remove", {idToDelete: id})
      .then((updatedNotes) => setNotes(Array.isArray(updatedNotes) ? updatedNotes : []))
      .catch(console.error);
  }

  const handleNoteAdd = async () => {
    console.log("Attempting to create note...");
    await invoke<Note[]>("handle_note_add", {})
      .then((updatedNotes) => setNotes(Array.isArray(updatedNotes) ? updatedNotes : []))
      .catch(console.error);;
  }

  const handleSave = async (newNoteArr: Note[]) => {
    await invoke<Note[]>("handle_note_save", {noteArr: newNoteArr})
      .then((updatedNotes) => setNotes(Array.isArray(updatedNotes) ? updatedNotes : []))
      .catch(console.error);
  }

  const handleNoteColorChange = (noteId: string, newColor: string) => {
    // Check every note in notes
    let newNoteArr = notes.map(note => {
      if (note.id === noteId) {
        return { ...note, color: newColor }; // Create new object, replacing only color
      }
      return note; // Return note as is
    });
    handleSave(newNoteArr);
  }

  const handleNoteContentChange = (noteId: string, newNoteContent: string) => {
    let newNoteArr = notes.map(note => {
      if (note.id === noteId) {
        return { ...note, noteContent: newNoteContent }
      }
      return note;
    });

    clearTimeout(saveTimers[noteId])

    // Debounce
    saveTimers[noteId] = setTimeout(() => {
      handleSave(newNoteArr);
    }, 1200);
  }

  const handleNotePosChange = (noteId: string, newPosX: number, newPosY: number) => {
    console.log("Attempting to rewrite pos...")
    let newNoteArr = notes.map(note => {
      if (note.id === noteId) {
        return { ...note, position: { x: newPosX, y: newPosY } }
      }
      return note;
    });
    handleSave(newNoteArr);
  }

  const handleNoteSizeChange = (noteId: string, newWidth: number, newHeight: number) => {
    console.log("Attempting to rewrite size...")
    let newNoteArr = notes.map(note => {
      if (note.id === noteId) {
        return { ...note, size: { width: newWidth, height: newHeight } }
      }
      return note;
    });
    handleSave(newNoteArr);
  }

  return (
    <main className="bg-zinc-900/50 w-screen h-screen overflow-hidden">

      <SettingsMenu
        isSettingsOpen={isSettingsOpen}
        onSettingsClose={() => setIsSettingsOpen(false)}
      />

      {/* Notes*/}
      {notes.map(note =>
        <div key={note.id}>
          <Note
            thisNote={note}
            textContent={note.noteContent}
            notePos={note.position}
            noteSize={note.size}
            onColorChange={(newColor: string) => handleNoteColorChange(note.id, newColor)}
            onNoteContentChange={(textValue: string) => handleNoteContentChange(note.id, textValue)}
            onPosChange={(newPosX: number, newPosY: number) => handleNotePosChange(note.id, newPosX, newPosY)}
            onSizeChange={(newWidth: number, newHeight: number) => handleNoteSizeChange(note.id, newWidth, newHeight)}
            onXClick={() => handleXClick(note.id)}
          />
        </div>
      )}

      {/* Add note button and settings icon - disappears with settings open */}
      {!isSettingsOpen &&
        <div>
          <img 
            src={settingsImg} 
            className="fixed w-8 h-8 bottom-4 left-4 invert-100 rounded-full cursor-pointer transition-all hover:rotate-90 hover:invert-75" 
            onClick={() => setIsSettingsOpen(true)}
          />
          

          <button 
            type="button" 
            className="fixed flex w-8 h-8 right-4 bottom-4 bg-zinc-300 rounded-full cursor-pointer transition-all hover:bg-zinc-400"
            onClick={() => handleNoteAdd()}
          >
            {/* + sign */}
            <svg viewBox="0 0 16 16" className="w-4 h-4 m-auto" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M8 3v10M3 8h10" />
            </svg>
          </button>
        </div>
      }
      
    </main>
  );
}

export default App;