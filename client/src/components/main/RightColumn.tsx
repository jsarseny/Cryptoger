import React, { 
    useRef,
    RefObject,
    useEffect, 
    useContext
} from "react";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import useTouchMove from "../../hooks/useTouchMove";
import smoothScroll from "../../utils/smoothScroll";
import { MainContextDestructor } from "./helpers/mainContext";

import RightHeader from "../right/RightHeader";
import ProfileMeta from "../right/ProfileMeta";
import DialogAttachments from "../right/DialogAttachments";

import "./RightColumn.scss";

export const scrollRightColumnTop = (ref?: RefObject<HTMLElement>) => {
    const container = (ref ? ref.current : document.querySelector(".RightBody")) as HTMLElement;
    if (!container) return;
    const children = container.children[0] as HTMLElement;

    return smoothScroll(container, children, "start");
}

const RightColumn: React.FC = () => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const { context, setContext }: MainContextDestructor = useContext(Context);

    const env = ENV.get();

    useEffect(scrollRightColumnTop, [context.current.user]);

    useEffect(() => {
        if (!env.isMobile) return;

        const column = wrapperRef.current!;
        const MiddleColumn = document.getElementsByClassName("MiddleColumn")[0] as HTMLDivElement;

        var onMove = (deltaX: number) => {
            var margin = -5 * 16 + deltaX / 5;
            if (margin >= 0) margin = 0;

            MiddleColumn.style.transition = "margin 0s";
            MiddleColumn.style.marginLeft = `${margin}px`;
        }

        var onCancel = () => {
            MiddleColumn.style.transition = "";
            MiddleColumn.style.marginLeft = "";
        }

        useTouchMove({
            element: column,
            onMove,
            onCancel,
            onRightSlide() {
                onCancel();
                setContext(prev => ({
                    ...prev,
                    isRightColumnActive: false
                }));
            },
        });
    }, []);

    return (
        <div className="right-column-wrapper" ref={wrapperRef}>
            {context.current.user && (
                <div className="RightColumn">
                    <RightHeader />
                    <div className="RightBody custom-scroll" ref={containerRef}>
                        <ProfileMeta />
                        <DialogAttachments />
                    </div>
                </div>
            )}
        </div>
    );
}

export default RightColumn;