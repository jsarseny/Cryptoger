import React from "react";
import Icon from "./Icon";

import "./Checkbox.scss";

type OwnProps = {
    label: any;
    checked: boolean;
    onChange: (active: boolean) => void; 
}

const Checkbox: React.FC<OwnProps> = ({
    label,
    checked,
    onChange
}) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        var target = e.currentTarget;

        onChange(target.checked);
    }

    return (
        <label className="Checkbox">
            <div className="input">
                <input
                    type="checkbox"
                    className="hidden"
                    onChange={handleChange}
                    checked={checked}
                />

                <div className="animation">
                    <Icon icon="done" />
                </div>
            </div>

            <div className="label">
                {label}
            </div>
        </label>
    );
}

export default Checkbox;