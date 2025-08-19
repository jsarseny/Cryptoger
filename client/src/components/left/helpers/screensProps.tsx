import React from "react";

import { MenuItem } from "../../ui/ContextMenu";
import { ScreenProps } from "../Screens";

import About from "../screens/About";
import Debug from "../../debug";
import Account from "../screens/Account";
import Settings from "../screens/Settings";
import SettingsLanguage from "../screens/settings/SettingsLanguage";
import SettingsInterface from "../screens/settings/SettingsInterface";

type ScreenOptionsProps = {
    [ key: string ]: JSX.Element;
}
type ScreensByNameProps = {
    [ key: string ]: ScreenProps
}

export const ScreenOptions: ScreenOptionsProps = {
    Account: (<MenuItem icon="logout" negative>Log Out</MenuItem>)
}

export const ScreensByName: ScreensByNameProps = {
    Account: {
        title: "Account",
        children: (<Account />),
        options: ScreenOptions.Account
    },
    Settings: {
        title: "Settings",
        children: (<Settings />)
    },
    SettingsInterface: {
        title: "Interface",
        children: (<SettingsInterface />)
    },
    Language: {
        title: "Language",
        children: (<SettingsLanguage/>)
    },
    About: {
        title: "About",
        children: (<About />)
    },

    Debug: {
        title: "App Debug",
        children: (<Debug />)
    }
}