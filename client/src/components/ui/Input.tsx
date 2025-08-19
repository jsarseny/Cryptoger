import React, { useMemo } from "react";

import ID from "../../utils/id";
import createClassName from "../../utils/createClassName";

import Button from "./Button";
import Advice, { OwnProps as AdviceComponent } from "./Advice";

import "./Input.scss";

interface InputComponent {
    type?: "text" | "password" | "email" | "radio" | "checkbox" | "submit";
    advice?: AdviceComponent;
    className?: string;
    label?: string;
    title?: string;
    name?: string;
    maxlength?: string;
    placeholder?: string;
    value?: string;
    disabled?: boolean;
    checked?: boolean;
    round?: boolean;
    autoComplete?: boolean;
    negative?: boolean;
    onInput?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onClick?: (e: React.MouseEvent) => void;
}

const Input: React.FC<InputComponent> = function({
    type = "text",
    advice,
    className,
    label,
    title,
    name,
    maxlength,
    placeholder,
    value,
    disabled,
    checked,
    round,
    autoComplete,
    negative,
    onInput,
    onChange,
    onClick
}) {
    const fullClassName = createClassName(
        "Input", 
        className,
        round && "round",
        negative && "negative"
    );

    const id = useMemo(ID, []);
    const renderJSX = (jsx: JSX.Element) => <div className={fullClassName}>{jsx}</div>;

    const handleClick = function(e: React.MouseEvent) {
        e.preventDefault();
        return onClick && onClick(e);
    }

    switch (type) {
        case "text":
        case "email":
        case "password":
            const maxLength = maxlength ? Number.parseInt(maxlength) : undefined;
            
            return renderJSX(
                <React.Fragment>
                    <input
                        type={type}
                        placeholder={placeholder || " "}
                        autoComplete={autoComplete ? "on" : "off"}
                        disabled={disabled}
                        name={name}
                        title={title}
                        maxLength={maxLength}
                        value={value}
                        id={id.toString()}
                        onInput={onInput}
                        onChange={onChange}
                    ></input>
                    <label htmlFor={id.toString()}>{label}</label>
                    {advice && (<Advice {...advice} />)}
                </React.Fragment>
            );
        case "radio":
        case "checkbox":
            return renderJSX(<input></input>)
        default: return renderJSX(<Button
            type="submit"
            className={createClassName(className)}
            onClick={handleClick}
            title={title}
            disabled={disabled}
            ripple
        >{label || value}</Button>);
    }
}

export default Input;