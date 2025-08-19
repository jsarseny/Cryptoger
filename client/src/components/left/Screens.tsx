import React, { 
    useRef,
    useEffect,
    useLayoutEffect
} from "react";

import useLang from "../../hooks/useLang";
import useTouchMove from "../../hooks/useTouchMove";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";
import { debounce } from "../../utils/schedulers";

import Icon from "../ui/Icon";
import ContextMenu from "../ui/ContextMenu";

import "./Screens.scss";

export type ScreenProps = {
    title: string;
    children: any;
    options?: JSX.Element;
}
export type ScreenSchemeProps = {
    screen: ScreenProps;
    deleted?: boolean;
}

type OwnProps = {
    scheme: ScreenSchemeProps[];
    onClose:  (screenId: number) => void;
}

const Screens: React.FC<OwnProps> = ({ scheme, onClose }) => {
    const lang = useLang();
    const containerRef = useRef<HTMLDivElement>(null);

    const handleClose = (screenId: number) => onClose(screenId);

    const getScreenElement = (screenId: number): HTMLDivElement | null => {
        var elements = document.querySelectorAll(".Screen");

        if (!elements) return null;
        return elements[screenId] as HTMLDivElement;
    }    
    
    const getActiveId = () => {
        for (let i = scheme.length - 1; i > -1; i--) {
            if (scheme[i] && !scheme[i].deleted) return i;
        }
        
        return 0;
    }

    const closeDebounce = debounce(handleClose, 200, false);

    useLayoutEffect(() => {
        const container = containerRef.current!;

        window.setTimeout(() => {
            Array.from(container.querySelectorAll(".Screen:not(.ready)")).map((elem, id) => {
                let element = elem as HTMLDivElement;
                let previous = getScreenElement(id - 1);
                let column = document.getElementsByClassName("LeftColumnMain")[0] as HTMLDivElement;

                let target = previous || column;
                element.classList.add("ready");

                var onMove = (deltaX: number) => {
                    var scale = 0.8 + deltaX / 10 / 100;
                    var opacity = 0 + deltaX / 3 / 100;

                    target.style.transition = "all 0s";
                    target.style.opacity = `${opacity > 1 ? 1 : opacity}`;
                    target.style.transform = `scale(${scale > 1 ? 1 : scale})`;
                }
        
                var onCancel = () => {
                    target.style.transition = "";
                    target.style.opacity = "";
                    target.style.transform = "";
                }

                useTouchMove({
                    element,
                    onMove,
                    onCancel,
                    onRightSlide: () => {
                        onCancel();
                        handleClose(id)
                    }
                });
            });
        }, 0);
    });

    useEffect(() => scheme.length ? keyboardListeners({ 
        onEsc: () => closeDebounce(getActiveId())
    }) : undefined, [ scheme ]);

    return (
        <div className="LeftScreens" ref={containerRef}>
            {scheme.map((item, i, arr) => {
                const isActive = (i === arr.length - 1 && !item.deleted) || (arr[i + 1] && arr[i + 1].deleted);
                const isPrevious = !isActive && i === arr.length - 2;

                return (
                    <div 
                        key={i}
                        className={createClassName(
                            "Screen", 
                            isActive && "active",
                            isPrevious && "previous",
                            item.deleted && "deleted"
                        )}
                    >
                        <div className="header">
                            <div className="header-tool" onClick={() => handleClose(i)}>
                                <Icon icon="arrow_back" />
                            </div>

                            <div className="header-title">{
                                // @ts-ignore
                                lang(`Left.Screen${item.screen.title}Title`) || item.screen.title
                            }</div>

                            {item.screen.options && (
                                <div className="header-tool ripple">
                                    <Icon icon="more_vert" />
                                    
                                    <ContextMenu ripple>
                                        {item.screen.options}
                                    </ContextMenu>
                                </div>
                            )}
                        </div>

                        <div className="body custom-scroll">{item.screen.children}</div>
                    </div>
                );
            })}
        </div>
    );
}

export default Screens;