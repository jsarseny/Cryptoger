import React, { Fragment } from "react";

import numeral from "../../../utils/numeral";
import createClassName from "../../../utils/createClassName";
import useLang, { useLangPlural } from "../../../hooks/useLang";
import { debounce } from "../../../utils/schedulers";

import Icon from "../../ui/Icon";
import Button from "../../ui/Button";

import "./MessageSelectToolbar.scss";

type OwnProps = {
    selectedMessages: string[];
    open: boolean;
    onClose: () => void;
    onReply: (messageId: string) => void; 
    onDelete: (messageIds: string[]) => void;
}

const MessageSelectToolbar: React.FC<OwnProps> = ({ 
    selectedMessages, 
    open, 
    onClose,
    onReply,
    onDelete
}) => {
    const lang = useLang();
    const pluralLang = useLangPlural();

    const handleClose = debounce(onClose, 100, false);

    const handleReply = () => {
        onClose();
        onReply(selectedMessages[0]);
    }

    const handleDelete = () => {
        onClose();
        onDelete(selectedMessages);
    }

    return (
        <div className={createClassName(
            "MessageSelectToolbar",
            open && "open"
        )}>
            {open && (
                <Fragment>
                    <Button
                        color="transparent"
                        className="message-select-tool"
                        title={lang("Misc.Cancel")}
                        ariaLabel="Deselect all messages"
                        onClick={handleClose}
                    >
                        <Icon icon="close" />
                    </Button>
                    
                    <div className="interactive-part">
                        <div className="text">{numeral(selectedMessages.length, pluralLang("Misc.Messages"))} {lang("Misc.Selected")}</div>
                    
                        {!!selectedMessages.length && (
                            <Fragment>
                                {selectedMessages.length < 2 && (
                                    <Button
                                        color="transparent"
                                        className="message-select-tool"
                                        title={lang("Middle.MessageContextReply")}
                                        ariaLabel="Reply on selected message"
                                        onClick={handleReply}
                                    >    
                                        <Icon icon="reply" />
                                    </Button>
                                )}
        
                                <Button
                                    color="transparent"
                                    className="message-select-tool negative"
                                    title={lang("Middle.MessageContextDelete")}
                                    ariaLabel="Delete selected messages"
                                    onClick={handleDelete}
                                >    
                                    <Icon icon="delete" />
                                </Button>
                            </Fragment>
                        )}
                    </div>
                </Fragment>
            )}
        </div>
    );
}

export default MessageSelectToolbar;