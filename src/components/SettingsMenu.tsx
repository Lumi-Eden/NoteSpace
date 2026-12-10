interface SettingsMenuProps {
    isSettingsOpen: boolean
}

export default function SettingsMenu({ isSettingsOpen }: SettingsMenuProps) {
    if (!isSettingsOpen) return null;
    return (
        <div className="bg-zinc-200 w-[80%] h-[80%]">
            
        </div>
    )
}