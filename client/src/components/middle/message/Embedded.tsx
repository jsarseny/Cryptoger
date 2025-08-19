import React, { useState, useEffect } from "react";

import { ApiMessage } from "../../../api/types";
import { selectUser } from "../../../modules/selectors/users";
import { selectMessageId } from "../../../modules/selectors/messages";
import { renderMessageText } from "../../common/helpers/renderMessageText";

import Loader from "../../ui/Loader";

import "./Embedded.scss";

type ComponentState = {
    title: string;
    message: ApiMessage | null;
    isError: boolean;
}

type OwnProps = {
    embeddedId: string;
}

const Embedded: React.FC<OwnProps> = ({ embeddedId }) => {
    const [ state, setState ] = useState<ComponentState>({
        title: "",
        message: null,
        isError: false
    });

    useEffect(() => {
        (async () => {
            const message = await selectMessageId(embeddedId);

            if (!message) return setState({ ...state, isError: true });

            const user = await selectUser(message.from);

            setState({
                message,
                title: user.fullname.split(" ")[0],
                isError: false
            });
        })();
    }, [embeddedId]);

    if (state.isError) return <React.Fragment />

    const isLoading = !state.title && !state.message;

    return (
        <div className="Embedded">
            <div className="embedded-content">
                <div className="embedded-message">
                    {isLoading ? (
                        <div className="loader">
                            <Loader />
                        </div>
                    ) : <>
                        <div className="embedded-message-title">{state.title}</div>
                        <div className="embedded-message-text no-line-break">{renderMessageText(state.message!, undefined)}</div>
                    </>}
                </div>
            </div>
        </div>
    );
}

export default Embedded;