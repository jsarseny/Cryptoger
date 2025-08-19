import React, { 
    useRef, 
    useState, 
    useEffect  
} from "react";

import Storage from "../../utils/storage";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";

import Ripple from "./Ripple";

import "./Dropdown.scss";

type OwnProps = {
    spoiler: string;
    type?: "default" | "bubble";
    shortcut?: string;
    className?: string;
    active?: boolean;
    badge?: JSX.Element | string;
    ripple?: boolean;
    shouldFocus?: boolean;
    onOpen?: () => void;
}

const Dropdown: React.FC<OwnProps> = ({
    spoiler,
    type = "default",
    shortcut,
    children,
    className,
    active = false,
    badge,
    ripple = true,
    shouldFocus = true,
    onOpen
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [ isActive, setActive ] = useState<boolean>(active);
    const settings = Storage.get().settings;

    const fullClassName = createClassName(
        "Dropdown", 
        className, 
        type === "bubble" && settings.bubbleInterface && "bubble",
        isActive && "active"
    );

    const handleClick = function() {
        const container = containerRef.current!;
        container.style.height = isActive ? "3.3rem" : container.scrollHeight + "px";
        
        if (shouldFocus) window.setTimeout(() => container.scrollIntoView({ 
            behavior: "smooth", 
            block: "nearest", 
            inline: "nearest" 
        }), 250);

        if (onOpen && !isActive) onOpen();
        return setActive(!isActive);
    }

    useEffect(() => {
        if (!isActive) return;

        return keyboardListeners({
            onEsc: () => handleClick()
        });
    }, [isActive]);

    return (
        <div className={fullClassName} ref={containerRef}>
            <div 
                className={createClassName(
                    "spoiler", 
                    ripple && "ripple",
                    shortcut && "with-icon"
                )} 
                title={spoiler + " - click for collapse"}
                onClick={handleClick}
            >
                <div className="title">
                    {shortcut && <div className="shortcut">
                        <i className={createClassName("uil", shortcut)} />
                    </div>}
                    <span className="text">{spoiler}</span>
                    {badge && <span className="badge">{badge}</span>}
                </div>
                <div className="icon">
                    <i className="uil uil-angle-down" />
                </div>
                {ripple && <Ripple />}
            </div>
            <div className="dropdown">{children}</div>
        </div>
    )
}

export default Dropdown;