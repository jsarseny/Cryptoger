import themes from "../styles/themes";
import Storage, { 
    defaultStorage, 
    WebStorageSettings 
} from "../utils/storage";

export default function useTheme() {
    var isStorageReady = Storage !== undefined && Storage.get instanceof Function;
    const currentSettings: WebStorageSettings = isStorageReady ? Storage.get().settings : defaultStorage.settings;
    const background = currentSettings.background !== "customImage" ? currentSettings.background : ""

    return {
        name: currentSettings.theme || "light",
        customizeProperties: {
            accent_rgb: !currentSettings.accent ? (themes[currentSettings.theme || "light"].accent_rgb) : currentSettings.accent,
            message_font_size: `${currentSettings.messageTextSize || 16}px`,
            chat_background: background
        },
        properties: {
            ...(themes[currentSettings.theme] || themes.light)
        }
    }
}