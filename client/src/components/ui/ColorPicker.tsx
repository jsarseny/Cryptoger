import React, { useCallback } from "react";

import createClassName from "../../utils/createClassName";
import { hex2rgb, parseCssRgb } from "../../utils/colors";

import "./ColorPicker.scss";

type OwnProps = {
    color?: string;
    size?: "small" | "medium" | "large";
    onChange: (color: string) => void;
}

// w/o central icon now
const ColorPicker: React.FC<OwnProps> = ({
    color,
    size = "medium",
    onChange
}) => {
    const handleChange = useCallback(function(e: React.ChangeEvent<HTMLInputElement>) {
        var hex = e.currentTarget.value;
        var RGBColor = Array(hex2rgb(hex, true)).join(",");

        return onChange(RGBColor);
    }, [onChange ]);

    const fullClassName = createClassName("ColorPicker", size);

    return (
        <label className={fullClassName} style={color ? { backgroundColor: color } : undefined}>
            <input type="color" onChange={handleChange} value={color && parseCssRgb(color)} />
        </label>
    );
}

export default ColorPicker;