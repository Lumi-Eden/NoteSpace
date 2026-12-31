import { useRef, useState } from "react";
import Draggable from "react-draggable";

import cogwheel from "../assets/cogwheel.svg";
import lines from "../assets/lines.png";
import textImg from "../assets/text.png";
import noteWhiteSvg from "../assets/notespace-white.svg";

import { EditorContent, useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Placeholder } from "@tiptap/extension-placeholder";
import { FontSize, TextStyle, Color } from "@tiptap/extension-text-style";

import handleFontSizeStep from "../utils/handleFontSizeStep";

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

interface NoteProps {
    thisNote: Note,
    textContent: string,
    notePos: Position,
    noteSize: Size
    onColorChange: (newColor: string) => void,
    onNoteContentChange: (textValue: string) => void,
    onPosChange: (newPosX: number, newPosY: number) => void,
    onSizeChange: (newWidth: number, newHeight: number) => void,
    onXClick: () => void
}

// Old notes were saved as plain text; new ones are HTML. Convert old ones on load.
const toHtml = (s: string) => {
    if (!s) return "";
    if (/<\/?(p|strong|em|u|s|br)\b/i.test(s)) return s; // already HTML
    const esc = s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return esc.split("\n").map(line => `<p>${line}</p>`).join("");
};

let topZ = 1; // Grows forever - works for now but should store order instead

export default function Note({ thisNote, textContent, notePos, noteSize, onColorChange, onNoteContentChange, onPosChange, onSizeChange, onXClick }: NoteProps) {
    const base = "flex flex-col w-fit h-fit";
    const headerBase = "flex justify-between w-auto h-8 px-1 py-0.5";
    const cursorGrab = "cursor-grab active:cursor-grabbing";
    const textareaBase = `p-2`;
    const colorPresets = [
        { key: "yellow", classes: "bg-yellow-200", shadow: "shadow-yellow-400" },
        { key: "gray", classes: "bg-gray-300", shadow: "shadow-gray-400" },
        { key: "purple", classes: "bg-purple-300", shadow: "shadow-purple-400" },
        { key: "green", classes: "bg-lime-300", shadow: "shadow-green-400" },
        { key: "blue", classes: "bg-blue-300", shadow: "shadow-blue-400" },
        { key: "brown", classes: "bg-taupe-500", shadow: "shadow-taupe-400" },
        { key: "rose", classes: "bg-rose-300", shadow: "shadow-rose-400" },
        { key: "mauve", classes: "bg-mauve-400", shadow: "shadow-mauve-400" }
    ]
    const textColorPresets = [
        { key: "red", classes: "bg-red-600", hex: "#dc2626" },
        { key: "blue", classes: "bg-blue-600", hex: "#2563eb" },
        { key: "green", classes: "bg-green-600", hex: "#16a34a" },
        { key: "yellow", classes: "bg-amber-400", hex: "#fbbf24" },
        { key: "gray", classes: "bg-gray-500", hex: "#6b7280" },
        { key: "purple", classes: "bg-purple-700", hex: "#6d28d9" },
        { key: "black", classes: "bg-black", hex: "#27272a" },
        { key: "white", classes: "bg-zinc-200", hex: "#e4e4e7" }
    ]

    const [customMenuShown, setCustomMenuShown] = useState(false);
    const [textColorMenuShown, setTextColorMenuShown] = useState(false);

    // react-draggable setup
    const noteRef = useRef<HTMLDivElement>(null);

    // Look through presets and if thisNote's color matches key in colorPresets, return only that preset
    const [activePreset, setActivePreset] = useState(colorPresets.find(p => p.key === thisNote.color) ?? colorPresets[0]); // <- If cant find a match, return first preset

    // Setup for react draggable - position storing and drag bool state
    const [draggablePos, setDraggablePos] = useState(notePos);
    const [isDragging, setIsDragging] = useState(false);

    // Bring to front logic
    const [zIndex, setZIndex] = useState(0);
    const bringToFront = () => setZIndex(++topZ);

    const handleColorChange = (color: string) => {
        console.log(`Attempting to change color to ${color}...`);
        setActivePreset(colorPresets.find(p => p.key === color) ?? colorPresets[0]);
    }

    // TipTap - rich text editor
    const FontSizeSteps = FontSize.extend({
        addKeyboardShortcuts() {
            return {
                "Ctrl-Alt-,": () => {
                    handleFontSizeStep(this.editor, "down");
                },
                "Ctrl-Alt-.": () => {
                    handleFontSizeStep(this.editor, "up")
                }
            }
        }
    })

    // Editor itself
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                blockquote: false,
                horizontalRule: false,
            }),
            Placeholder.configure({ placeholder: "Your note..." }),
            TextStyle,
            FontSizeSteps,
            Color
        ],
        content: toHtml(textContent),
        editorProps: {
            attributes: { class: "outline-none min-h-full" },
        },
        onUpdate: ({ editor }) => onNoteContentChange(editor.getHTML()),
    });

    // Re-renders only the toolbar's active states when the selection/marks change
    const active = useEditorState({
        editor,
        selector: ({ editor }) => ({
            bold: editor?.isActive("bold") ?? false,
            italic: editor?.isActive("italic") ?? false,
            underline: editor?.isActive("underline") ?? false,
            strike: editor?.isActive("strike") ?? false,
        }),
    });

    // Contents, classes and functionality for each button in toolbar
    const tiptapToolbar = [
        { label: "B", cls: "font-bold", on: active?.bold, run: () => editor?.chain().focus().toggleBold().run() },
        { label: "I", cls: "italic", on: active?.italic, run: () => editor?.chain().focus().toggleItalic().run() },
        { label: "U", cls: "underline", on: active?.underline, run: () => editor?.chain().focus().toggleUnderline().run() },
        { label: "S", cls: "line-through", on: active?.strike, run: () => editor?.chain().focus().toggleStrike().run() },
    ]

    const tiptapFontSizeBar = [
        { label: "16", value: "16px", run: () => editor.chain().focus().setFontSize("16px") },
        { label: "8", value: "8px", run: () => editor.chain().focus().setFontSize("8px") },
        { label: "12", value: "12px", run: () => editor.chain().focus().setFontSize("12px") },
        { label: "18", value: "18px", run: () => editor.chain().focus().setFontSize("18px") },
        { label: "24", value: "24px", run: () => editor.chain().focus().setFontSize("24px") },
        { label: "28", value: "28px", run: () => editor.chain().focus().setFontSize("28px") },
        { label: "32", value: "32px", run: () => editor.chain().focus().setFontSize("32px") },
    ]

    const applyTextColor = (color: string) => {
        if (!editor) return;

        if (!color) editor.chain().focus().unsetColor().run();
        else editor.chain().focus().setColor(color).run();
    }

    return (
        <Draggable
            nodeRef={noteRef}
            handle=".note-handle"
            onStop={(e, data) => { 
                const noteWidth = noteRef.current?.offsetWidth ?? 0;
                const noteHeight = noteRef.current?.offsetHeight ?? 0;

                const maxX = Math.max(0, window.innerWidth - noteWidth);
                const maxY = Math.max(0, window.innerHeight - noteHeight);

                const nextX = Math.min(maxX, Math.max(0, data.x));
                const nextY = Math.min(maxY, Math.max(0, data.y));

                setDraggablePos({ x: nextX, y: nextY });
                onPosChange(nextX, nextY); 
                console.log(`${e.target} had position changed.`); 
                setIsDragging(false); 
            }}
            onStart={() => {
                setIsDragging(true);
                bringToFront()
            }}
            // defaultPosition={notePos}    
            position={draggablePos}
        >
            <div className="absolute" style={{ zIndex }} ref={noteRef}>
                {/* Color preset toolbar */}
                <div className={
                    `flex flex-col absolute gap-y-1 top-1/2 -translate-y-1/2 cursor-pointer transition-[right,opacity]
                    ${customMenuShown ? "right-full opacity-100" : "right-0 opacity-0 pointer-events-none"}`
                }>

                    {/* Color pick switch icon */}
                    <div className={`bg-zinc-800 -z-10 flex flex-col flex-wrap w-18 h-10 p-2 mr-1 rounded-tl-2xl`}>
                        {/* T icon */}
                        <img src={textImg} className={`absolute w-7 p-0.5 m-auto bg-zinc-300 grayscale-100 invert-100 translate-x-1/2 transition-[opacity,rotate] duration-300
                            ${textColorMenuShown ? "opacity-100" : "opacity-0 rotate-360"}
                        `}
                            draggable="false"
                            onClick={() => setTextColorMenuShown(prev => !prev)}
                        />
                        {/* Note icon */}
                        <img src={noteWhiteSvg}
                            className={`absolute w-7 bg-zinc-800 translate-x-1/2 transition-[opacity,rotate] duration-300
                                ${textColorMenuShown ? "opacity-0 -rotate-360" : "opacity-100"}
                            `} 
                            draggable="false"
                            onClick={() => setTextColorMenuShown(prev => !prev)}
                        />
                    </div>

                    <div className="relative flex h-33">
                        {/* Text color picker */}
                        <div className={
                            `bg-zinc-800 absolute flex flex-wrap gap-2 w-18 h-33 p-3 mr-1 transition-[left] duration-300
                            ${textColorMenuShown ? "left-0 opacity-100" : "left-full opacity-0 pointer-events-none"}`
                        }>
                            {textColorPresets.map((preset) => (
                                // Color options
                                <div
                                    key={preset.key}
                                    className={`w-5 h-5 ${preset.classes} border border-black/15 shadow-lg rounded-full cursor-pointer hover:ring-2 hover:ring-zinc-700 hover:ring-offset-2`}
                                    onClick={() => {
                                        applyTextColor(preset.hex)
                                    }}
                                ></div>
                            ))}
                        </div>

                        {/* Note color picker */}
                        <div className={
                            `bg-zinc-800 absolute flex flex-wrap gap-2 w-18 h-33 p-3 mr-1 transition-[left] duration-300
                            ${textColorMenuShown ? "left-full opacity-0 pointer-events-none" : "left-0 opacity-100"}`
                        }>  
                            {colorPresets.map((preset) => (
                                // Color options
                                <div
                                    key={preset.key}
                                    className={`w-5 h-5 ${preset.classes} border border-black/15 shadow-lg rounded-full cursor-pointer hover:ring-2 hover:ring-zinc-700 hover:ring-offset-2`}
                                    onClick={() => {
                                        handleColorChange(preset.key); // Will need merging with onColorChange()
                                        onColorChange(preset.key)
                                    }}
                                ></div>
                            ))}
                        </div>
                    </div>

                    {/* Font size Toolbar */}
                    <div className={
                        `bg-zinc-800 flex flex-col gap-1 w-18 h-12 p-2 pr-3 rounded-b-lg transition-[left,opacity] 
                        ${customMenuShown ? "left-0 opacity-100" : "left-full opacity-0"}`
                    }>
                        <select
                            className="text-md"
                            onChange={(e) => {
                                const newFSize = e.target.value // New font size selected
                                if (!editor) return;
                                if (!newFSize) editor.chain().focus().unsetFontSize().run(); // If no new font size -> fallback to default
                                else editor.chain().focus().setFontSize(newFSize).run(); // Set font size to newly selected font size
                            }}
                        >
                            {/* fsb = fontsize btn */}
                            {tiptapFontSizeBar.map(fsb => (
                                <option key={fsb.label} value={fsb.value}>{fsb.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Rich text Toolbar */}
                <div className={
                    `bg-zinc-800 absolute flex flex-col gap-1 w-fit h-fit p-2 pr-3 top-1/2 -translate-y-1/2 rounded-r-lg transition-[left,opacity,scale] 
                    ${customMenuShown ? "left-full opacity-100" : "left-0 opacity-0"}`
                }>
                    {tiptapToolbar.map(b => (
                        <button
                            key={b.label}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={b.run}
                            className={`text-sm rounded cursor-pointer ${b.cls} transition-[width,height]
                                ${b.on ? "w-5 h-5 my-0.5 bg-white text-zinc-900 ring-1 ring-white/40" : "w-4 h-4  text-zinc-200 hover:bg-zinc-700 hover:text-white"}
                            `}
                        >
                            {b.label}
                        </button>
                    ))}
                </div>

                {/* Note */}
                <div className={`${base} shadow-2xl shadow-${activePreset.key}-400 transition-transform duration-150 ${isDragging ? "scale-105" : "scale-100"}`} >
                    <header className={`note-handle ${headerBase} bg-zinc-800 border-b border-b-zinc-600 rounded-t-lg ${cursorGrab}`}>
                        <img src={cogwheel} className={`w-4 invert-75 cursor-pointer hover:rotate-90 transition-[rotate] ${isDragging ? "p-0.5 scale-140" : ""}`} draggable="false" onClick={() => setCustomMenuShown(!customMenuShown)} />
                        <img src={lines} className="w-7 h-5 invert-60 pointer-none" draggable="false" />
                        <span className={`text-zinc-200 text-xl leading-6 cursor-pointer`} onMouseDown={onXClick}>x</span>
                    </header>

                    {/* Note content */}
                    <div
                        style={{ width: `${noteSize.width}px`, height: `${noteSize.height}px` }}
                        className={`${textareaBase} ${activePreset.classes} resize overflow-auto min-w-28 min-h-27 text-zinc-800 rounded-b-lg focus:outline-0 transition-colors`}
                        onClick={() => {
                            editor?.commands.focus();
                            setCustomMenuShown(true);    // Show note settings menu,
                            setTextColorMenuShown(true); // when a user clicks it.
                        }}
                        onMouseUp={(e) => {
                            const target = e.currentTarget;
                            if (target.offsetWidth !== noteSize.width || target.offsetHeight !== noteSize.height) {
                                onSizeChange(target.offsetWidth, target.offsetHeight);
                            }
                        }}
                        aria-placeholder="Your note..."
                    >
                        <EditorContent editor={editor} className="h-[90%]" />
                    </div>
                </div>
            </div>
        </Draggable>
    )
}