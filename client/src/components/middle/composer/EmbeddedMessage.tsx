import React, { 
    useMemo,
    Fragment, 
    useState,
    useEffect,
} from "react";

import useLang from "../../../hooks/useLang";
import createClassName from "../../../utils/createClassName";

import { ApiMessage } from "../../../api/types";
import { selectUser } from "../../../modules/selectors/users";
import { selectMessageId } from "../../../modules/selectors/messages";
import { renderMessageText } from "../../common/helpers/renderMessageText";

import Icon from "../../ui/Icon";
import Loader from "../../ui/Loader";

import "./EmbeddedMessage.scss";

type OwnProps = {
    mode: "reply" | "edit";
    messageId: string | null;
    open: boolean;
    onClose: () => void;
}

type ComponentState = {
    loading: boolean;
    title: string | null;
    message: ApiMessage | null;
}

const EmbeddedMessage: React.FC<OwnProps> = ({ 
    mode = "reply",
    messageId, 
    open, 
    onClose
}) => {
    const [ state, setState ] = useState<ComponentState>({
        loading: false,
        message: null,
        title: null
    });
    
    const lang = useLang();
    const memoId = useMemo(() => messageId, [messageId]);

    useEffect(() => {
        if (!messageId) return;
        setState(prev => ({ ...prev, loading: true }));

        (async () => {
            const selected = await selectMessageId(messageId);

            var title = null;

            if (!selected) return;

            if (mode == "reply") {
                let user = await selectUser(selected.from);
                title = user.fullname.split(" ")[0];
            } else {
                title = lang("Middle.ComposerEditMessage");
            }
            
            return setState({
                title,
                loading: false,
                message: selected
            });
        })();      
    }, [memoId, mode]);

    const className = createClassName(
        "EmbeddedMessage",
        open && "open"
    );

    return (
        <div className={className}>
            {open && (
                <Fragment>
                    <div 
                        className="cancel-button"
                        title={lang("Middle.ComposerCancelReplying")}
                        aria-label="Cancel replying"
                        onClick={onClose}
                    >
                        <Icon icon="close" />
                    </div>
                    
                    <div className="embedded-content" title={lang("Middle.ComposerFocusMessage")}>
                        {state.loading && <Loader />}
                        {
                            state.message 
                            && state.title 
                            && !state.loading 
                            && (
                                <div className="embedded-message">
                                    <div className="embedded-message-title">{state.title}</div>
                                    <div className="embedded-message-text no-line-break">{renderMessageText(state.message!, undefined)}</div>
                                </div>
                            )
                        }
                    </div>
                </Fragment>
            )}
        </div>
    );
}

export default EmbeddedMessage;