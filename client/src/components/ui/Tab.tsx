import React, { useRef } from "react";
import createClassName from "../../utils/createClassName";
import Badge from "../common/Badge";

import "./Tab.scss";

export type ShortTab = {
    title: string;
    badge?: any;
    muted?: boolean;
};

type OwnProps = {
    title: string;
    active: boolean;
    muted?: boolean;
    badge?: any,
    onClick: (self: HTMLDivElement) => void;
}

const Tab: React.FC<OwnProps> = ({
    title,
    badge,
    muted,
    active,
    onClick,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const target = e.target as HTMLDivElement;

        return onClick(target);
    }

    return (
        <div
            className={createClassName("Tab ripple", active && "active")}
            ref={containerRef}
            onClick={handleClick}
        >
            <div className="preview">
                <span>{title}</span>
                {badge && <Badge children={badge} muted={muted} />}
            </div>
        </div>
    );
}

export default Tab;