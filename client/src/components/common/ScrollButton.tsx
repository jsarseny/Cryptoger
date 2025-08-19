import React from "react";
import smoothScroll from "../../utils/smoothScroll";
import createClassName from "../../utils/createClassName";

import Icon from "../ui/Icon";
import Badge from "./Badge";

import "./ScrollButton.scss";

type OwnProps = {
    open: boolean;
    target?: HTMLElement | null;
    container?: HTMLElement | null;
    badge?: string | number | JSX.Element;
    direction?: "top" | "bottom";
    onClick?: (e: React.MouseEvent<HTMLDivElement>) => void; 
}

const ScrollButton: React.FC<OwnProps> = ({
    open,
    target,
    container,
    badge,
    direction = "bottom",
    onClick
}) => {
    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (onClick) onClick(e);
        if (!target || !container) return;

        return smoothScroll(container, target, "end");
    }

    return (
        <div
            onClick={(e) => handleClick(e)}
            className={createClassName(
                "ScrollButton", 
                open && "open",
                direction
            )}
        >
            <div className="scroll-button-inner">
                {badge && <Badge children={badge} />}
                <Icon icon={direction == "bottom" ? "arrow_downward_alt" : "arrow_upward_alt"} />
            </div>
        </div>
    );
}

export default ScrollButton;