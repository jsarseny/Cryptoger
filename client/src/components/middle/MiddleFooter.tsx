import React, { useContext, useState } from "react";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import createClassName from "../../utils/createClassName";

import { ComposerState, ComposerStateDispatch } from "../main/MiddleColumn";

import Modal from "../ui/Modal";
import Composer from "./composer/Composer";

import "./MiddleFooter.scss";

export type MessageState = ComposerState["message"];

export const MESSAGE_ATTACHMENTS_LIMIT = 2;
export const MESSAGE_TEXT_LIMIT = 4096;

const MiddleFooter: React.FC = () => {
    const { ComposerState, setComposerState }: ComposerStateDispatch = useContext(Context);

    const message = ComposerState.message;
    const allowSend = Boolean(message.text.length > 0 || message.attachments.length > 0);

    const [ isModalOpen, setIsModalOpen ] = useState<boolean>(false);
    const handleModalClose = () => setIsModalOpen(false);

    const env = ENV.get();

    const shouldShowNotch = ComposerState.shouldShowNotch && !ComposerState.isSelectionMode && !env.isMobile

    return (
        <div className={createClassName(
            "MiddleFooter",
            allowSend && "can-send",
            shouldShowNotch && "show-notch",
            message.attachments.length > 0 && "activeAttachments",
        )}>
            <Composer />

            <Modal 
                title="Delete Message" 
                subtitle="Are you sure you want to delete this message?" 
                isOpen={isModalOpen} 
                canInstantClose 
                onClose={handleModalClose}
                actions={[{
                    children: "Delete for all members",
                    negative: true,
                    isClosing: true,
                }, {
                    children: "Delete Just for Me",
                    negative: true,
                    isClosing: true
                }, {
                    children: "Cancel",
                    isClosing: true
                }]}  
            />
        </div>
    );
}

export default MiddleFooter;