import { get } from "idb-keyval";
import useTheme from "../hooks/useTheme";
import ENV from "../utils/environment";
import Storage, { WebStorageProps } from "../utils/storage";

var backgroundBlobURL: string = "";

const useClassListToggle = (elem: HTMLElement, condition: boolean, ...tokens: string[]) => {
    condition 
        ? elem.classList.add(...tokens)
        : elem.classList.remove(...tokens);
}

export default {
    start() {
        const root = document.documentElement;
        const applyStyles = function(value: WebStorageProps) {
            const env = ENV.get();
            const currentTheme = useTheme();
            const settings = value.settings;
            const customizeProperties = currentTheme.customizeProperties;
        
            root.classList.remove("dark", "light", "bubble", "solid");
            root.classList.add(currentTheme.name);

            Object.keys(customizeProperties).forEach(key => {
                // @ts-ignore
                root.style.setProperty(`--${key}`, customizeProperties[key]);
            });

            if (settings.background == "customImage") root.style.setProperty("--chat_background", `url(${backgroundBlobURL})`);

            useClassListToggle(root, env.isMobile, "mobile");
            useClassListToggle(root, env.isSingleColumnLayout, "single-column-layout");
            useClassListToggle(
                root, 
                window.innerWidth < 1366 && !env.isMobile,
                "small-width-desktop"
            );

            root.classList.add(settings.bubbleInterface ? "bubble" : "solid");
        }

        this.background();
        applyStyles(Storage.get());

        Storage.onchange(applyStyles);
        window.addEventListener("resize", () => {
            return applyStyles(Storage.get())
        });
    },

    background() {
        get("custom-background").then(blob => {
            if (!blob) return;
            if (blob instanceof Blob) {
                URL.revokeObjectURL(backgroundBlobURL);

                const url = backgroundBlobURL = URL.createObjectURL(blob);
                document.documentElement.style.setProperty("--chat_background", `url(${url})`);
            }
        });
    }
}