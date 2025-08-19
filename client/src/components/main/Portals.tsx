import React from "react";
import ReactDOM from "react-dom";
import { useRef } from "../../hooks/useRef";

const PortalsRoot: HTMLDivElement = document.getElementById("portals") as HTMLDivElement;

const createPortal = function(Component: new() => React.Component) {
    const element = useRef<HTMLElement>(null);

    ReactDOM.createPortal(Component, PortalsRoot);

    return {
        remove: () => PortalsRoot.removeChild(element.current!)
    }
}

export default createPortal;