import React, { useCallback } from "react";
import createClassName from "../../utils/createClassName";

import "./Switch.scss";

type OwnProps = {
    id?: string;
    value?: string;
    title?: string;
    name?: string;
    checked?: boolean;
    disabled?: boolean;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onCheck: (isChecked: boolean) => void;
}

const Switch: React.FC<OwnProps> = function({
    id,
    value,
    title,
    name,
    checked,
    disabled,
    onChange,
    onCheck
}) {
    const handleChange = useCallback(function(e: React.ChangeEvent<HTMLInputElement>) {
        if (disabled) return;
        if (onChange) onChange(e);
        if (onCheck) onCheck(e.currentTarget.checked);
    }, [ onChange, onCheck ]);

    const fullClassName = createClassName(
        "Switch",
        disabled && "disabled"
    )

    return (
        <label className={fullClassName} title={title}>
            <input
                type="checkbox"
                id={id}
                name={name}
                value={value}
                checked={checked}
                disabled={disabled}
                onChange={handleChange}
            />
            <div className="animation" />
        </label>
    );
}

export default Switch;