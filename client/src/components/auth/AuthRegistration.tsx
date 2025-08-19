import React, { useState, useMemo } from "react";

import useLang from "../../hooks/useLang";
import createClassName from "../../utils/createClassName";
import getRequestQuery from "../../utils/getRequestQuery";

import Button from "../ui/Button";
import Input from "../ui/Input";

import "./AuthRegistration.scss";

export type InputValues = {
    login: string;
    password: string;
    hash: string;
    firstname: string;
    surname: string;
}
type OwnProps = {
    onScreenSwitch: (e?: React.MouseEvent) => void;
    onSubmit: (inputsState: InputValues) => any;
}
interface ComponentState {
    stage: 0 | 1;
    canFlipNext: boolean;
    canSubmit: boolean;
}

const AuthRegistration: React.FC<OwnProps> = ({ onScreenSwitch, onSubmit }) => {
    const [ config, setConfig ] = useState<ComponentState>({
        stage: 0,
        canFlipNext: false,
        canSubmit: false
    });
    const [ inputValues, setInputValues ] = useState<InputValues>({
        login: "",
        password: "",
        hash: (getRequestQuery().hash || "").slice(0, 8),
        firstname: "",
        surname: ""
    });

    const lang = useLang();

    useMemo(() => {
        var permission = true;

        if (config.stage) {
            if (inputValues.firstname.trim().length < 2) permission = false;
            if (inputValues.surname.trim().length < 2) permission = false;

            return setConfig({
                ...config,
                canSubmit: permission
            });
        } else {
            if (
                inputValues.login.trim().length < 1
                || inputValues.password.length < 6
                || inputValues.password.length < 6
                || inputValues.hash.trim().length < 8
            ) permission = false;

            return setConfig({
                ...config,
                canFlipNext: permission
            });
        }
    }, [ inputValues ]);

    const handleTyping = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;
        return setInputValues({
            ...inputValues,
            [ target.name ]: target.value
        });
    }

    const renderSlideButton = () =>{
        if (config.stage) {
            return (<div className="button-group">
                <Button 
                    className="smallArrow filled" 
                    ripple 
                    onClick={() => setConfig({
                        ...config,
                        stage: 0
                    })}
                >
                    <i className="uil uil-angle-left" />
                </Button>
                <Button 
                    className="filled"
                    children={lang("Auth.Submit")}
                    disabled={!config.canSubmit}
                    onClick={(e) => onSubmit(inputValues)}
                    ripple
                />
            </div>);
        } else return <Button 
            className="filled"
            disabled={!config.canFlipNext}
            ripple
            onClick={() => setConfig({
                ...config,
                stage: 1
            })}
        >
            <span>{lang("Misc.Next")}</span>
            <i className="uil uil-angle-right" />
        </Button>;
    }

    const AuthRegistrationInputs = createClassName("AuthRegistrationInputs", !!config.stage && "stage-2");
    
    return (
        <div className="AuthRegistration">
            <h1>{lang("Auth.Signup")}</h1>
            <div className={AuthRegistrationInputs}>
                <div className="inline">
                    <Input round type="text" name="login" label={lang("Auth.Email")} onInput={handleTyping} advice={{
                        icon: "uil-lock",
                        header: lang("Auth.Email"),
                        text: lang("Auth.EmailDescription")
                    }} />
                    <Input round type="password" label={lang("Auth.Password")} name="password" onInput={handleTyping} advice={{
                        icon: "uil-key-skeleton-alt",
                        header: lang("Auth.Password"),
                        text: lang("Auth.PasswordDescription")
                    }} />
                    <Input round type="text" label={lang("Auth.Hash")} value={inputValues.hash} name="hash" onInput={handleTyping} maxlength="8" advice={{
                        icon: "uil-shield-check",
                        header: lang("Auth.Hash"),
                        text: lang("Auth.HashDescription")
                    }} />
                </div>
                <div className="inline">
                    <Input round type="text" label={lang("Auth.Firstname")} name="firstname" onInput={handleTyping} advice={{
                        icon: "uil-user",
                        header: lang("Auth.Firstname"),
                        text: lang("Auth.FirstnameDescription")
                    }} />
                    <Input round type="text" label={lang("Auth.Surname")} name="surname" onInput={handleTyping} advice={{
                        icon: "uil-user",
                        header: lang("Auth.Surname"),
                        text: lang("Auth.SurnameDescription")
                    }} />
                </div>
            </div>

            <div className="control-panel">
                {renderSlideButton()}
                <span>{lang("Misc.Or")}</span>
                <Button children={lang("Auth.LoginButton")} onClick={() => onScreenSwitch()} ripple />
            </div>
        </div>
    );
}

export default AuthRegistration;