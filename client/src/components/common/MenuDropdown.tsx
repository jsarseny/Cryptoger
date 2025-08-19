import React from "react";
import useLang from "../../hooks/useLang";
import createClassName from "../../utils/createClassName";

import Ripple from "../ui/Ripple";
import ContextMenu, { MenuItem } from "../ui/ContextMenu";

import "./MenuDropdown.scss";

type OwnProps = {
    open: boolean;
    onChoice: (screenName: string) => any;
    onOpen: () => void;
    onClose: () => void;
}
type MenuTag = {
    screenId: string;
    title: string;
    icon: string;
}

const MenuDropdown: React.FC<OwnProps> = ({ 
    open, 
    onChoice, 
    onOpen,
    onClose
}) => {
    const lang = useLang();

    const MenuScheme: MenuTag[] = [{
        screenId: "Account",
        title: lang("Left.ScreenAccountTitle"),
        icon: "account_circle"
    }, {
        screenId: "Settings",
        title: lang("Left.ScreenSettingsTitle"),
        icon: "settings"
    }, {
        screenId: "About",
        title: lang("Left.ScreenAboutTitle"),
        icon: "info"
    }];

    return (
        <ContextMenu
            open={open}
            origin="left top"
            originOpen="left bottom"
            onOpen={onOpen}
            onClose={onClose}
        >
            {MenuScheme.map((tag, i) => (
                <MenuItem children={tag.title} icon={tag.icon} key={i} onClick={() => onChoice(tag.screenId)} />
            ))}

            <span className="context-menu-footer">
                Cryptoger Web v1.0
            </span>
        </ContextMenu>
    );
}

export default MenuDropdown;