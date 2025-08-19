import React, { 
    useMemo,
    useCallback
} from "react";

import "./RangeSlider.scss";

type OwnProps = {
    min?: number;
    max?: number;
    step?: number;
    value: number;
    label?: string;
    showValue?: boolean;
    onChange: (value: number) => void;
}

const RangeSlider: React.FC<OwnProps> = function({
    min = 0,
    max = 100,
    step = 1,
    value,
    label,
    showValue = true,
    onChange
}) {
    const handleChange = useCallback(function(event: React.ChangeEvent<HTMLInputElement>) {
        const value = event.currentTarget.value;

        return onChange(Number(value));
    }, [ onChange ]);

    const trackWidth = useMemo(() => {
        const possibleValuesLength = (max - min) / (step || 1);
        return ((value - min) / possibleValuesLength) * 100;
    }, [ value, max, min, step ]);

    return (
        <div className="RangeSlider">
            {(label || showValue) && <div className="range-label">
                {label && <div className="text">{label}</div>}
                {showValue && <div className="value">{value}</div>}
            </div>}
            <div className="range-input">
                <div className="filled-range" style={{width: trackWidth + "%"}}/>
                <input 
                    type="range"
                    value={value}
                    min={min}
                    max={max}
                    step={step}
                    onChange={handleChange}
                />
            </div>
        </div>
    );
}

export default RangeSlider;