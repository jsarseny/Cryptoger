import React, { 
    useState,
    Fragment
} from "react";

import createClassName from "../../utils/createClassName";
import getRequestQuery from "../../utils/getRequestQuery";

import { registration } from "../../modules/common/auth";
import { InputValues as RegistValues } from "./AuthRegistration";

import Loader from "../ui/Loader";
import AuthLogin from "./AuthLogin";
import AuthRegistration from "./AuthRegistration";

import "./Auth.scss";

type AuthState = {
    screen: number;
    loading: boolean;
    loadingSubtitle: string;
}
type OwnProps = {
    onAuth: () => void;
}

const Auth: React.FC<OwnProps> = function({ onAuth }): JSX.Element {
    const [ state, setState ] = useState<AuthState>({
        screen: getRequestQuery().act === "signup" ? 1 : 0,
        loading: false,
        loadingSubtitle: "Init Auth Module"
    });

    const handleScreenSwitch = function() {
        return setState({
            ...state,
            screen: Number(!state.screen)
        });
    }

    const handleLogin = function() {
        setState({
            ...state,
            loading: true,
            loadingSubtitle: "Authorization"
        });
        return onAuth();
    }
    const handleRegistrationSubmit = async function(inputsState: RegistValues) {
        setState({
            ...state,
            loading: true,
            loadingSubtitle: "Authorization"
        });

        const succ = await registration(inputsState);
        if (!succ) return;

        return onAuth();
    }

    const className = createClassName("viewport", Boolean(state.screen) ? "signup" : "login");

    return (
        <Fragment>
            { state.loading 
            ? <Loader subtitle={state.loadingSubtitle} /> 
            : <div className="Auth custom-scroll">
                <div className={className}>
                    <AuthLogin 
                        onScreenSwitch={handleScreenSwitch}
                        onSuccessful={handleLogin}
                    />
                    <AuthRegistration 
                        onScreenSwitch={handleScreenSwitch}
                        onSubmit={handleRegistrationSubmit}
                    />
                </div>
            </div>}
        </Fragment>
    );
}

export default Auth;