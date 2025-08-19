import React, { useMemo, useState } from "react";
import { login } from "../../modules/common/auth";
import useLang from "../../hooks/useLang";

import Input from "../ui/Input";
import Button from "../ui/Button";

import "./AuthLogin.scss";

export type InputValues = {
    login: string;
    password: string;
}

type OwnProps = {
    onScreenSwitch: (e?: React.MouseEvent) => void;
    onSuccessful: () => void;
}
type ComponentState = {
    canSubmit: boolean;
    isLoadingSubmit: boolean;
    errorText: string | null;
}

const AuthLogin: React.FC<OwnProps> = ({ onScreenSwitch, onSuccessful }) => {
    const [ state, setState ] = useState<ComponentState>({
        canSubmit: false,
        isLoadingSubmit: false,
        errorText: null
    });

    const [ inputValues, setInputValues ] = useState<InputValues>({
        login: "",
        password: "",
    });

    const lang = useLang();

    useMemo(() => {
        var permission = true;

        if (inputValues.login.length < 1|| inputValues.password.length < 1) 
            permission = false;

        return setState({
            ...state,
            canSubmit: permission
        });
    }, [ inputValues ]);

    const handleTyping = (e: React.KeyboardEvent<HTMLInputElement>) => {
        const target = e.target as HTMLInputElement;

        return setInputValues({
            ...inputValues,
            [ target.name ]: target.value
        });
    }
    const handleSubmit = async () => {
        setState({ ...state, isLoadingSubmit: true, errorText: null });

        const res = await login(inputValues);

        if (res.error) return setState({
            ...state,
            isLoadingSubmit: false,
            errorText: res.error.error_msg
        });

        setState({ ...state, isLoadingSubmit: false });
        onSuccessful();
    }

    return (
        <div className="AuthLogin">
            <h1>{lang("Auth.Login")}</h1>

            <Input
                round
                type="email"
                name="login"
                label={lang("Auth.Email")}
                placeholder=" "
                onInput={handleTyping}
            />
            <Input
                round
                type="password"
                name="password"
                label={lang("Auth.Password")}
                placeholder=" "
                onInput={handleTyping}
            />

            <div className="control-panel">
                <Button 
                    children={lang("Auth.Submit")} 
                    className="filled"
                    disabled={!state.canSubmit}
                    loading={state.isLoadingSubmit}
                    onClick={handleSubmit}
                    ripple 
                />

                <span>{lang("Misc.Or")}</span>

                <Button children={lang("Auth.SignupButton")} onClick={() => onScreenSwitch()} ripple />
            </div>
            {state.errorText && <div className="auth-error-message">{state.errorText}</div>}
        </div>
    );
}

export default AuthLogin;