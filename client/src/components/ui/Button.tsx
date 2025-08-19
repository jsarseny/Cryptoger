import React from "react";
import createClassName from "../../utils/createClassName";

import Icon from "./Icon";
import Ripple from "./Ripple";
import Loader from "./Loader";

import "./Button.scss";

export interface IButton {
    type?: "button" | "submit" | "reset";
    color?: "primary" | "secondary" | "transparent";
    negative?: boolean;
    title?: string;
    icon?: string;
    children?: any;
    className?: string;
    ariaLabel?: string;
    disabled?: boolean;
    ripple?: boolean;
    loading?: boolean;
    onClick?: (e: React.MouseEvent) => void;
    onContextMenu?: (e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement, MouseEvent>) => void;
}

const Button: React.FC<IButton> = ({
    type,
    className,
    color,
    icon,
    negative,
    title,
    children,
    ariaLabel,
    disabled,
    ripple,
    loading,
    onClick,
    onContextMenu
}) => {
    const fullClassName = createClassName(
        "Button",
        className,
        color,
        negative && "negative",
        disabled && "disabled",
        type === "submit" && "filled",
        ripple && "ripple",
        loading && "loading"
    );

    const handleClick = function(e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) {
        if (disabled || loading || !onClick) return false;
        return onClick(e);
    }
    const handleContextMenu = function(e: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement, MouseEvent>) {
        e.preventDefault();
        return onContextMenu && onContextMenu(e);
    }

    return (
        <button
            type={type}
            title={title}
            disabled={disabled}
            onClick={handleClick}
            className={fullClassName}
            onContextMenu={handleContextMenu}
            aria-label={ariaLabel}
        >
            {loading && <Loader />}

            <div className="content centered">
                {icon && <Icon icon={icon} />}
                {<div className="text">{children || ""}</div>}
            </div>

            {!disabled && ripple && <Ripple /> }
        </button>
    );
}

export default Button;