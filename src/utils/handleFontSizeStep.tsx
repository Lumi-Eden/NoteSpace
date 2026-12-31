import type { Editor } from "@tiptap/react";

const FONT_SIZES = [8, 12, 16, 18, 24, 28, 32];
const DEFAULT_SIZE = 16;

export default function handleFontSizeStep(editor: Editor, direction: "up" | "down") {
    const current = parseInt(editor.getAttributes("textStyle").fontSize, 10) || DEFAULT_SIZE;

    // If direction === up, next equals next bigger size, else next smaller size
    const next = direction === "up"
        ? FONT_SIZES.find(size => size > current)
        : [...FONT_SIZES].reverse().find(size => size < current);

    // if next is defined, set font size to next
    if (next !== undefined) {
        editor.chain().focus().setFontSize(`${next}px`).run();
    }

    return true;
}