import editImg from "../assets/edit.png";

interface SettingsMenuProps {
    isSettingsOpen: boolean,
    onSettingsClose: () => void
}

export default function SettingsMenu({ isSettingsOpen, onSettingsClose }: SettingsMenuProps) {

    const shortcuts = {
        fullscreen: "ctrl+alt+F",
        showHide: "ctrl+alt+N"
    }

    if (!isSettingsOpen) return null;
    return (
        // Overlay
        <div className="z-999999 fixed flex inset-0 w-full h-full"> {/* z-index so notes dont go above - Temporary fix!!!! */}
            {/* Settings popup window */}
            <div className="bg-zinc-400/25 flex flex-col w-[92%] h-[92%] m-auto rounded-2xl backdrop-blur-md">
            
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
                            <div id="row" className="flex py-1 px-2 rounded-lg">
                                <span className="font-bold">Fullscreen</span>
                                <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.fullscreen}</kbd> 
                                <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                            </div>
                            <div id="row" className="flex py-1 px-2 rounded-lg">
                                <span className="font-bold">Show/hide</span> 
                                <kbd className="ml-auto px-5 rounded-2xl">{shortcuts.showHide}</kbd> 
                                <img src={editImg} className="w-5 h-5 ml-1 invert-80 hover:invert-100 cursor-not-allowed" />
                            </div>
                        </div>
                    </section>
                </div>
                {/* Settings content - end */}

            </div>
        </div>
    )

}