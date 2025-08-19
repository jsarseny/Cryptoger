import React, {
    useMemo, 
    useState 
} from "react";

import Storage, { 
    defaultStorage, 
    WebStorageProps 
} from "../../../../utils/storage";

import styles from "../../../../styles/styles";
import useLang from "../../../../hooks/useLang";
import useTheme from "../../../../hooks/useTheme";
import createClassName from "../../../../utils/createClassName";

import { rgb2hex } from "../../../../utils/colors";
import { del, update } from "idb-keyval";

import Ripple from "../../../ui/Ripple";
import Switch from "../../../ui/Switch";
import Dropdown from "../../../ui/Dropdown";
import RadioGroup from "../../../ui/RadioGroup";
import ColorPicker from "../../../ui/ColorPicker";
import RangeSlider from "../../../ui/RangeSlider";
import { InlineSetting } from "../Settings";

const SettingsInterface: React.FC = function() {
    const [ WebStorage, setWebStorage ] = useState<WebStorageProps>(Storage.get());
    const currentTheme = useTheme();

    const lang = useLang();
    var accent = useMemo(function() {
        let rgb = currentTheme.customizeProperties.accent_rgb.replace(/ /ig, "").split(",");

        return rgb2hex(rgb[0], rgb[1], rgb[2]);
    }, [ currentTheme ]);

    const resetDefault = () => {
        editBackground("");
        return setWebStorage(prev => {
            const newValue = {
                ...prev,
                settings: defaultStorage.settings
            }

            Storage.set(() => newValue);
            return newValue;
        });
    }

    const handleChange = (field: string, value: any) => {
        return setWebStorage(prev => {
            const newValue = {
                ...prev,
                settings: {
                    ...prev.settings,
                    [ field ]: value
                }
            }

            Storage.set(() => newValue);
            return newValue;
        });
    }

    const editBackground = (bg: string) => {
        var value = null;
        if (bg.includes("#")) {
            var gradient = bg.split(", ");
            if (gradient.length > 1) value = `linear-gradient(${bg})`;
            else value = bg; 
        } else value = bg;

        handleChange("background", value);

        if (value == "customImage") styles.background();
        else del("custom-background");
    }

    const handleBackgroundFile = (event: React.ChangeEvent<HTMLInputElement>) => {
        const input = event.currentTarget;
        const file = input.files && input.files[0];
        if (!file || !/^image\//.test(file.type)) return;

        return update("custom-background", () => new Blob([ file ], { type: file.type }))
        .then(() => editBackground("customImage"));
    }

    const [ key, setKey ] = useState<string>("enter");
    const colors = [ 
        "#FED6BC", "#FFFADD", "#DEF7FE", "#E7ECFF", "#C3FBD8", "#FDEED9", "#B5F2EA", "#C6D8FF",
        "#A47053", "#EFCA66", "#ECDAB9", "#909CAC", "#A35233", "#42281C", "#D6834F"
    ];
    const gradients = [ 
        "45deg, #ff9a9e, #fad0c4, #fad0c4", "to top, #a18cd1, #fbc2eb", "120deg, #fccb90, #d57eeb",
        "120deg, #f093fb, #f5576c", "120deg, #fa709a, #fee140", "120deg, #30cfd0, #330867",
        "135deg, #667eea, #764ba2", "to top, #cd9cf2, #f6f3ff", "to top, #7028e4, #e5b2ca",
        "to top, #09203f, #537895", "to bottom, #323232 0%, #3F3F3F 40%, #1C1C1C 150%", 
        "-225deg, #231557 0%, #44107A 29%, #FF1361 67%, #FFF800 100%"
    ];

    return (
        <div className="SettingsInterface">
            <div className="infoblock">
                <div className="title">{lang("Left.ScreenInterfaceCommon")}</div>
                {/* <InlineSetting 
                    icon="uil-circle-layer"
                    label={lang("Left.ScreenInterfaceBubble")}
                    title="Toggle Interface Style"
                    action={<Switch 
                        title="Toggle Interface Style"
                        checked={WebStorage.settings.bubbleInterface}
                        onCheck={(checked: boolean) => handleChange("bubbleInterface", checked)}
                    />}
                /> */}

                <InlineSetting 
                    icon="dark_mode"
                    label={lang("Left.ScreenInterfaceDark")}
                    title="Toggle Dark Mode"
                    action={<Switch 
                        title="Toggle Dark Mode"
                        checked={WebStorage.settings.theme === "dark"}
                        onCheck={(checked: boolean) => handleChange("theme", (checked ? "dark" : "light"))}
                    />}
                />
                <InlineSetting 
                    icon="palette"
                    label={lang("Left.ScreenInterfaceAccent")}
                    title="Change Accent Color"
                    action={<ColorPicker
                        color={accent}
                        size="small"
                        onChange={(color: string) => handleChange("accent", color)}
                    />}
                />
                <InlineSetting className="solid" title="Change Message Text Size">
                    <RangeSlider 
                        min={12}
                        max={22}
                        value={WebStorage.settings.messageTextSize}
                        label={lang("Left.ScreenInterfaceMSize")}
                        onChange={(size) => handleChange("messageTextSize", size)}
                    />
                </InlineSetting>
                <InlineSetting 
                    className="negative" 
                    icon="block"
                    label={lang("Left.ScreenInterfaceRestore")}
                    title="Reset Interface Settings To Default" 
                    onClick={resetDefault}
                />
            </div>

            <div className="infoblock">
                <div className="title">{lang("Left.ScreenInterfaceBackground")}</div>
                <InlineSetting 
                    className="no-mg ripple" 
                    icon="upload" 
                    label={lang("Left.ScreenInterfaceUploadImage")}
                    action={<input type="file" className="hidden" accept="image/*" onChange={handleBackgroundFile} />}
                />

                <InlineSetting 
                    className="no-mg" 
                    icon="colorize" 
                    label={lang("Left.ScreenInterfaceBGColor")}
                    action={<ColorPicker
                        color={WebStorage.settings.background}
                        size="small"
                        onChange={(color) => editBackground(rgb2hex(color))}
                    />}
                />

                {/* <Dropdown 
                    spoiler={lang("Left.ScreenInterfaceSolidColor")}
                    type="bubble"
                    badge={`${colors.length} items`}
                >
                    <div className="color-grid">
                        {colors.map((color, i) => {
                            return (
                                <div key={i} className={createClassName(
                                    "color ripple",
                                    WebStorage.settings.background.toUpperCase() === color && "active"
                                )} onClick={() => editBackground(color)}>
                                    <div className="background" style={{ backgroundColor: color }} />
                                    <Ripple />
                                </div>
                            );
                        })}
                    </div>
                </Dropdown>
                <Dropdown 
                    spoiler={lang("Left.ScreenInterfaceGradient")}
                    type="bubble"
                    badge={`${gradients.length} items`}
                >
                    <div className="color-grid">
                        {gradients.map((gradient, i) => {
                            var bg = `linear-gradient(${gradient})`
                            return (
                                <div key={i} className={createClassName(
                                    "color ripple",
                                    WebStorage.settings.background === bg && "active"
                                )} onClick={() => editBackground(gradient)}>
                                    <div className="background" style={{ backgroundImage: bg }} />
                                    <Ripple />
                                </div>
                            );
                        })}
                    </div>
                </Dropdown> */}
            </div>
            <div className="infoblock">
                <div className="title">Keyboard</div>
                <RadioGroup 
                    selected={key}
                    name="keyboard-send-button"
                    onChange={(value) => setKey(value)}
                    buttons={[{
                        label: "Enter",
                        value: "enter",
                        subLabel: "For new line press Shift + Enter"
                    }, {
                        label: "Shift + Enter",
                        value: "shift+enter",
                        subLabel: "For new line press Enter"
                    }]}
                />
            </div>
        </div>
    );
}

export default SettingsInterface;