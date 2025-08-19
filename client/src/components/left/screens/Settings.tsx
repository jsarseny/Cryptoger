import React, { useContext } from "react";

import useLang from "../../../hooks/useLang";
import Context from "../../../utils/context";
import createClassName from "../../../utils/createClassName";
import { ScreensByName } from "../helpers/screensProps";

import Icon from "../../ui/Icon";
import Ripple from "../../ui/Ripple";
import Dropdown from "../../ui/Dropdown";
import SettingsHeader from "./settings/SettingsHeader";

import "./Settings.scss";

export interface InlineSetting {
    label?: string;
    className?: string;
    icon?: string;
    action?: any;
    title?: string;
    onClick?: (e: React.MouseEvent<HTMLLabelElement>) => void;
}
export const InlineSetting: React.FC<InlineSetting> = ({ children, label, className, icon, action, title, onClick }) => {
    return (
        <label className={createClassName("InlineSetting", className)} role="button" title={title} onClick={onClick}>
            {children}
            {(label || icon) && <div className="label">
                {icon && (
                    <div className="icon">
                        <Icon icon={icon} />
                    </div>
                )}
                {label && <div className="text">{label}</div>}
            </div>}
            {action && <div className="switch">{action}</div>}
            {className && className.includes("ripple") && <Ripple />}
        </label>
    );
}

const Settings: React.FC = function() {
    const lang = useLang();
    const { buildScreen } = useContext(Context);
    
    return (
        <div className="Settings">
            <div className="infoblock no-padding">
                <SettingsHeader />
            </div>
            <div className="infoblock no-pt">
                <InlineSetting 
                    className="EditProfileLink" 
                    icon="account_circle" 
                    label={lang("Left.ScreenSettingsEditProfile")}
                    onClick={() => buildScreen(ScreensByName.Account)}
                />
            </div>
            <div className="infoblock">
                <InlineSetting 
                    icon="brush" 
                    label={lang("Left.ScreenSettingsInterface")}
                    onClick={() => buildScreen(ScreensByName.SettingsInterface)}
                />
                <InlineSetting 
                    icon="notifications" 
                    label={lang("Left.ScreenSettingsNotifications")}
                />
                <InlineSetting 
                    icon="database" 
                    label={lang("Left.ScreenSettingsStorage")}
                />
                <InlineSetting 
                    icon="translate" 
                    label={lang("Left.ScreenSettingsLanguage")}
                    onClick={() => buildScreen(ScreensByName.Language)}
                />
            </div>
        </div>
    );
}

export default Settings;