import editImg from "../assets/edit.png";

interface SettingsMenuProps {
    isSettingsOpen: boolean,
    onSettingsClose: () => void
}

export default function SettingsMenu({ isSettingsOpen, onSettingsClose }: SettingsMenuProps) {

    const shortcuts = {
        fullscreen: "ctrl+alt+F",
        showHide: "ctrl+alt+N",
        bold: "ctrl+B",
        italic: "ctrl+I",
        underline: "ctrl+U",
        strikethrough: "ctrl+shift+S",
        fontSizeUp: "ctrl+alt+.",
        fontSizeDown: "ctrl+alt+,",
    }

    if (!isSettingsOpen) return null;
    return (
        // Overlay
        <div className="z-999999 fixed flex inset-0 w-full h-full"> {/* z-index so notes dont go above - Temporary fix!!!! */}
            {/* Settings popup window */}
            <div className="bg-zinc-800/70 flex flex-col w-[92%] h-[92%] m-auto rounded-2xl backdrop-blur-lg">
            
                {/* Settings header */}
                <header className="flex w-full h-14 border-b border-zinc-600">
                    <h2 className="text-2xl font-bold text-white m-auto">Settings</h2>
                    <button 
                        className="fixed text-white font-bold leading-0 w-7 h-7 rounded-full top-3.5 right-2 cursor-pointer transition-colors hover:bg-zinc-500"
                        onClick={onSettingsClose}
                    >X</button>
                </header>

                {/* Settings content - start */}
                <div className="flex flex-col w-full h-fit px-5 py-2">
                    <section className="text-white">
                        <h2 className="text-xl font-semibold ml-2">Shortcuts</h2>
                        <div className="bg-zinc-800/60 p-2 my-1 rounded-2xl">
                            <h3 className="text-lg font-bold ml-2">General</h3>
                            <div className="grid grid-cols-2 *:odd:border-r">
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Fullscreen</span>
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.fullscreen}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Show/hide</span> 
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.showHide}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                            </div>

                            <h3 className="text-lg font-bold mt-2 ml-2">Text editor</h3>
                            <div className="grid grid-cols-2 *:odd:border-r">
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Bold</span>
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.bold}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">italic</span> 
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.italic}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Underline</span>
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.underline}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Strikethrough</span> 
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.strikethrough}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Font Size Up</span>
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.fontSizeUp}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                                <div id="row" className="flex py-1 px-4">
                                    <span className="font-bold">Font Size Down</span> 
                                    <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.fontSizeDown}</kbd> 
                                    <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
                {/* Settings content - end */}

            </div>
        </div>
    )

}