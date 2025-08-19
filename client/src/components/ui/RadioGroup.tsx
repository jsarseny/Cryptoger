import React, { useCallback } from "react";
import createClassName from "../../utils/createClassName";

import Radio, { RadioProps } from "./Radio";

import "./RadioGroup.scss";

type OwnProps = {
    title?: string;
    id?: string;
    className?: string;
    name: string;
    buttons: RadioProps[];
    selected?: string;
    disabled?: boolean;
    onChange: (value: string) => void;
};

const RadioGroup: React.FC<OwnProps> = ({
    title,
    id,
    className,
    name,
    buttons,
    selected,
    disabled,
    onChange,
}) => {
    const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const { value } = event.currentTarget;
        onChange(value);
    }, [ onChange ]);

    return (
        <div className={createClassName("RadioGroup", className)}>
            {title && <div className="title">{title}</div>}
            <div className="buttons">
                {buttons.map(function(radio, i) {
                    return <Radio 
                        name={name}
                        key={i}
                        disabled={disabled}
                        value={radio.value}
                        checked={selected === radio.value}
                        label={radio.label}
                        subLabel={radio.subLabel}
                        onChange={handleChange}
                    />
                })}
            </div>
        </div>
    );
}

export default RadioGroup;