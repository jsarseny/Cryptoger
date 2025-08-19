import React, { Fragment, useContext, useState } from "react";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import Storage from "../../utils/storage";
import ApiCache from "../../api/lib/cache";

import Button from "../ui/Button";
import Dropdown from "../ui/Dropdown";

import "./debug.scss";

type DebugCodePreview = {
    title?: string;
}
const DebugCodePreview: React.FC<DebugCodePreview> = ({ title, children }) => (
    <Fragment>
        {title && <span className="pre-title">{title}</span>}
        <pre className="app-debug-textarea custom-scroll">
            {children}
        </pre>
    </Fragment>
);

const Debug: React.FC = () => {
    const { context } = useContext(Context);
    const [ updateFlag, setUpdateFlag ] = useState<boolean>(false);

    const env = ENV.get();
    const webStorage = Storage.get();
    const apiRuntime = ApiCache.c;

    return (
        <div className="Debug">
            <div className="infoblock app-debug-update-button-inner">
                <Button
                    ripple
                    color="primary"
                    onClick={() => setUpdateFlag(!updateFlag)}
                    children={"Force Component Update"}
                />
            </div>

            <div className="infoblock">
                <Dropdown spoiler="Global State" shortcut="bug_report">
                    <DebugCodePreview title="Main.tsx / React State / Local Storage">{JSON.stringify(context, null, 2)}</DebugCodePreview>
                </Dropdown>
                <Dropdown spoiler="API Runtime" shortcut="bug_report">
                    <DebugCodePreview title="cache.ts">{JSON.stringify(apiRuntime, null, 2)}</DebugCodePreview>
                </Dropdown>
                <Dropdown spoiler="Local Web Storage" shortcut="bug_report">
                    <DebugCodePreview title="storage.ts">{JSON.stringify(webStorage, null, 2)}</DebugCodePreview>
                </Dropdown>
                <Dropdown spoiler="Environment" shortcut="bug_report">
                    <DebugCodePreview title="environment.ts">{JSON.stringify(env, null, 2)}</DebugCodePreview>
                </Dropdown>
            </div>
        </div>
    )
}

export default Debug;

type ButtonOwnProps = {
    onOpen: () => void;
}

export const DebugButton: React.FC<ButtonOwnProps> = ({ onOpen }) => {
    return (
        <div id="app-debug-call" onClick={onOpen}>
            Open Debug
        </div>
    );
}