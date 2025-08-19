import React, { useContext } from "react";

import useLang from "../../hooks/useLang";
import Context from "../../utils/context";
import createClassName from "../../utils/createClassName";
import { debounce } from "../../utils/schedulers";
import ContextMenu, { MenuItem } from "../ui/ContextMenu";
import { ScreensByName } from "./helpers/screensProps";

import Icon from "../ui/Icon";

import "./Menu.scss";

type OwnProps = {
    active: boolean;
    onClick: () => void;
}

type MenuTag = {
    screenId: string;
    title: string;
    icon: string;
}

const Menu: React.FC<OwnProps> = ({ active, onClick }) => {
    const { searchState, setSearchState, buildScreen } = useContext(Context);

    const lang = useLang();
    const handleClick = () => {
        if (!searchState.active) return onClick();

        setSearchState({
            ...searchState,
            query: "",
            active: false,
            loading: false
        });
    }

    const handleMenuChoice = (screenName: string) => buildScreen(ScreensByName[screenName]);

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

    const fullClassName = createClassName(
        "LeftMenuTrigger",
        "ripple",
        searchState.active && "arrow-left",
        active && !searchState.active && "arrow-up"
    );
    
    const renderMenu = () => {
        if (searchState.active) return;

        return (
            <ContextMenu
                origin="left top"
                originOpen="left bottom"
                onOpen={handleClick}
                onClose={handleClick}
            >
                {MenuScheme.map((tag, i) => (
                    <MenuItem children={tag.title} icon={tag.icon} key={i} onClick={() => handleMenuChoice(tag.screenId)} />
                ))}

                <span className="context-menu-footer">
                    Cryptoger Web v1.0
                </span>
            </ContextMenu>
        );
    }

    return (
        <div className="LeftMenu">
            <div 
                className={fullClassName} 
                title={searchState.active ? "Return to dialogs" : "Menu"}
                onClick={searchState.active ? handleClick : undefined}
            >
                <div className="icon menu">
                    <Icon icon="menu" className="iconMenu" />
                </div>
                <div className="icon arrow">
                    <Icon icon="expand_less" className="iconArrow" />
                </div>

                {renderMenu()}
            </div>
        </div>
    );
}

export default Menu;