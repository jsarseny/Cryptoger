import React from "react";
import createClassName from "../../utils/createClassName";

import "./Icon.scss";

type OwnProps = {
    icon: string;
    size?: 18 | 24 | 36 | 48;
    color?: "dark" | "light" | "secondary";
    className?: string;
    title?: string;
    onClick?: () => void;
}

const Icon: React.FC<OwnProps> = ({ icon, size = 24, color, title, className, onClick }) => {
    const fullClassName = createClassName("Icon", className, "md-" + size );

    return (
        <i className={fullClassName} title={title} onClick={onClick} >{icon}</i>
    );
}

export default Icon;