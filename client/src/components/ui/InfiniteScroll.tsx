import React from "react";
import createClassName from "../../utils/createClassName";

import "./InfiniteScroll.scss";

export type ScrollDirection = "Backwards" | "Forwards";

type OwnProps = {
    className: string;
    children: any;
    componentRef: React.RefObject<HTMLDivElement>;
    onLoadMore: (direction: ScrollDirection) => void;
    onScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
    onKeyDown?: (e: React.KeyboardEvent<HTMLDivElement>) => void;
}

const InfiniteScroll: React.FC<OwnProps> = function({
    className,
    children,
    componentRef,
    onLoadMore,
    onScroll,
    onKeyDown
}) {
    const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
        if (onScroll) onScroll(e);
    }

    return (
        <div
            ref={componentRef}
            className={createClassName("InfiniteScroll", className)}
            onScroll={handleScroll}
            onKeyDown={onKeyDown}
        >
            {children}
        </div>
    );
}

export default InfiniteScroll;