import React from "react";
import createClassName from "../../utils/createClassName";

import Icon from "../ui/Icon";

import "./NothingFound.scss";

type OwnProps = {
    icon?: string;
    text?: string | JSX.Element;
    description?: string | JSX.Element;
    className?: string;
}

const NothingFound: React.FC<OwnProps> = ({
    icon,
    text,
    description,
    className
}) => {
    const title = text || "Nothing Found!"

    return (
        <div className={createClassName("NothingFound", className)}>
            {icon && <div className="icon">
                <Icon icon={icon} />
            </div>}

            <div className="text">{title}</div>

            {description && <div className="description">{description}</div>}
        </div>
    );
}

export default NothingFound;