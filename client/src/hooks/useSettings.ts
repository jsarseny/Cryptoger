import { useState } from "react";
import Storage, { WebStorageSettings } from "../utils/storage";

export default function useSettings() {
    const [ settings, setSettings ] = useState<WebStorageSettings>(Storage.get().settings);

    Storage.onchange((value) => setSettings(value.settings));

    return settings;
}