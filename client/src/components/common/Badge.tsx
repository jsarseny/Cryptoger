import React from "react";
import createClassName from "../../utils/createClassName";

import "./Badge.scss";

type OwnProps = {
    children: any;
    className?: string;
    muted?: boolean;
}

const Badge: React.FC<OwnProps> = ({
    children,
    className,
    muted
}) => {
    const fullClassList = createClassName(
        "Badge",
        className,
        muted && "muted"
    );

    return (
        <div className={fullClassList}>
            {children}
        </div>
    );
}

export default Badge;