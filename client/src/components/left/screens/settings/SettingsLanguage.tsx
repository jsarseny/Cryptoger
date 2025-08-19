import React, { useContext, useState } from "react";

import Storage from "../../../../utils/storage";
import useLang from "../../../../hooks/useLang";

import { reloadApp } from "../../../../App";

import RadioGroup from "../../../ui/RadioGroup";

const SettingsLanguage: React.FC = function() {
    const lang = useLang();

    const [ key, setKey ] = useState<string>(
        Storage.get().settings.lang
    );

    const handleChange = (code: string) => {
        Storage.set(prev => ({
            ...prev,
            settings: {
                ...prev.settings,
                lang: code
            }
        }));

        setKey(code);
        reloadApp();
    }
    
    return (
        <div className="SettingsLanguage">
            <div className="infoblock">
                <RadioGroup 
                    selected={key}
                    name="app-global-language"
                    onChange={handleChange}
                    buttons={[{
                        label: "English",
                        value: "EN",
                        subLabel: "English"
                    }, {
                        label: "Русский",
                        value: "RU",
                        subLabel: "Russian"
                    }]}
                />
            </div>

            <div className="infoblock">
                <span className="infoblock-subtitle">
                    {lang("Left.ScreenLanguageSubtitle")}
                </span>
            </div>
        </div>
    );
}

export default SettingsLanguage;