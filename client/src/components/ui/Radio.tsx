import React from "react";
import createClassName from "../../utils/createClassName";

import "./Radio.scss";

export type RadioProps = {
    label: string;
    subLabel?: string;
    name?: string,
    value: string;
    checked?: boolean;
    disabled?: boolean;
} 
interface OwnProps extends RadioProps {
    className?: string,
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
}

const Radio: React.FC<OwnProps> = function({
    value,
    className,
    name,
    label,
    subLabel,
    disabled,
    checked,
    onChange
}) {
    const handleChange = function(event: React.ChangeEvent<HTMLInputElement>) {

    }

    const fullClassName = createClassName(
        "Radio", 
        className,
        disabled && "disabled"
    );

    return (
        <label className={fullClassName} title={label}>
            <div className="radio-button">
                <input
                    type="radio"
                    className="hidden"
                    onChange={onChange}
                    value={value}
                    name={name}
                    checked={checked}
                />
                <div className="animation" />
            </div>
            <div className="radio-label">
                <div className="radio-label-title">{label}</div>
                {subLabel && <div className="radio-label-subtitle">{subLabel}</div>}
            </div>
        </label>
    );
}

export default Radio;