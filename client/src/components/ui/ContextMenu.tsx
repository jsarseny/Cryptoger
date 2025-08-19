import React, { 
    useRef, 
    useState, 
    useEffect,
} from "react";

import ENV from "../../utils/environment";
import useClickAway from "../../hooks/useClickAway";
import useHistoryBack from "../../hooks/useHistory";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";
import { debounce } from "../../utils/schedulers";

import Icon from "./Icon";
import Ripple from "./Ripple";

import "./ContextMenu.scss";

export type MenuItemProps = {
    children: any;
    icon?: string;
    negative?: boolean;
    isClosing?: boolean;
    onClick?: (e?: React.MouseEvent<HTMLDivElement>) => void;
};

export const MenuItem: React.FC<MenuItemProps> = ({
    children,
    icon,
    negative,
    isClosing,
    onClick
}) => {
    const handleClick = (e: React.MouseEvent) => {
        if (isClosing === false) e.stopPropagation();

        if (onClick) onClick();
    }

    return (
        <div 
            className={createClassName("MenuItem", negative && "negative")} 
            onClick={handleClick}
        >
            {icon && <div className="icon">
                <Icon icon={icon} />
            </div>}
            <div className="text">{children}</div>
        </div>
    );
}

enum TargetType {
    Element,
    Mouse
}

type OwnProps = {
    target?: TargetType;
    className?: string;
    trigger?: "click" | "contextmenu" | "mouseover";
    container?: HTMLElement | Element;
    ripple?: boolean;
    originOpen?: string;
    origin?: string;
    children: any;
    open?: boolean;
    originX?: number;
    originY?: number;
    onOpen?: (...args: any[]) => void;
    onClose?: (...args: any[]) => void;
    instanceClose?: boolean;
}

const BUBBLE_LIST_MARGIN = 12;

const ContextMenu: React.FC<OwnProps> = ({
    target = 0,
    trigger = "click",
    className,
    container,
    originOpen = "right bottom",
    origin = "right top",
    ripple,
    children,
    open,
    originX,
    originY,
    instanceClose,
    onOpen,
    onClose,
}) => {
    const [ isActive, setIsActive ] = useState<boolean>(false);
    const [ isClosed, setIsClosed ] = useState<boolean>(false);
    const [ style, setStyle ] = useState({ 
        left: "-9999px", 
        top: "-9999px",
        transformOrigin: origin
    });

    const conteinerRef = useRef<HTMLDivElement>(null);
    const Trigger = useRef<HTMLDivElement>(null);
    const List = useRef<HTMLDivElement>(null);

    const handleClose = () => {
        setIsClosed(true);
        if (onClose) onClose();

        return setTimeout(() => setIsActive(false), 250);
    };

    const env = ENV.get()

    const calculateRect = debounce((e: React.MouseEvent) => {
        const list = List.current!;
        const trigger = Trigger.current!;
        const triggerRect = trigger.getBoundingClientRect();

        const calculateOrigin = (trigger: DOMRect, list: HTMLDivElement) => {
            var [ originX, originY ] = originOpen.split(" ");
            var top, left;

            if (originX == "right") left = trigger.x + trigger.width - list.offsetWidth;
            else left = trigger.x;

            if (originY == "bottom") top = trigger.y + trigger.height + BUBBLE_LIST_MARGIN;
            else top = trigger.y - list.offsetHeight - BUBBLE_LIST_MARGIN;

            return { 
                top: top + "px", 
                left: left + "px"
            }
        }

        switch (target) {
            case TargetType.Element:
                setStyle({
                    ...calculateOrigin(triggerRect, list),
                    transformOrigin: origin
                });
                break;
            case TargetType.Mouse:
                var containerRect = container?.getBoundingClientRect();

                var startX = originX || e?.clientX || 0;
                var startY = originY || e?.clientY || 0;
                var transformOriginVert = "top";
                var transformOriginHoriz = "left";

                if (containerRect) {
                    let contEndX = containerRect.x + containerRect.width;
                    let contEndY = containerRect.y + containerRect.height;

                    if (startX + list.offsetWidth >= contEndX) {
                        startX = startX - list.offsetWidth;
                        transformOriginHoriz = "right";
                    }

                    if (startX - containerRect.x <= 0) {
                        startX = containerRect.x + BUBBLE_LIST_MARGIN;
                        transformOriginHoriz = "right";
                    }

                    if (startY + list.offsetHeight >= contEndY) {
                        startY = startY - list.offsetHeight;
                        transformOriginVert = "bottom";
                    }
                }

                setStyle({
                    left: `${startX}px`,
                    top: `${startY}px`,
                    transformOrigin: `${transformOriginVert} ${transformOriginHoriz}`
                });
                break;
            default: return;
        }
    }, 0, false);
    
    const handleTrigger = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        
        if (isActive) return handleCloseDebounce();
        if (onOpen) onOpen();

        setIsActive(true);
        setIsClosed(false);
        return calculateRect(e);
    };

    const handleCloseDebounce = debounce(handleClose, 150, false);

    if (trigger !== "mouseover") {
        useClickAway(List, handleCloseDebounce);
    }

    useEffect(() => {
        return isActive ? calculateRect() : undefined;
    }, [children, target, trigger]);

    useEffect(() => isActive ? keyboardListeners({
        onEsc: handleCloseDebounce
    }) : undefined, [ isActive ]);

    useHistoryBack({
        isActive: isActive,
        onBack: handleCloseDebounce
    });

    if (open && !isActive) setIsActive(true);

    return (
        <div 
            className={createClassName("ContextMenu", className)} 
            ref={Trigger} 
            onClick={(trigger === "click" && !isActive) ? handleTrigger : undefined}
            onContextMenu={trigger === "contextmenu" ? handleTrigger : undefined}
        >
            {isActive && (
                <div
                    ref={conteinerRef}
                    className={createClassName(
                        "ContextMenuList", 
                        isActive && "active",
                        isClosed && "closed"
                    )}
                >
                    <div 
                        ref={List} 
                        style={style} 
                        className="list" 
                        onClick={instanceClose == false ? undefined : handleClose}
                    >
                        {children}
                    </div>
                </div>
            )}
            {ripple && <Ripple />}
        </div>
    );
}

export default ContextMenu;