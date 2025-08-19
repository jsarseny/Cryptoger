import React, { useState } from "react";

import { ApiDialog } from "../../../api/types";

import numeral from "../../../utils/numeral";
import useLang, { useLangPlural } from "../../../hooks/useLang";

import Loader from "../../ui/Loader";
import Checkbox from "../../ui/Checkbox";
import Modal, { ModalWindow } from "../../ui/Modal";

import "./index.scss";
import createClassName from "../../../utils/createClassName";

type DeleteMessagesModalProps = ModalWindow & {
    messages: string[];
    onLocalDelete: (ids: string[]) => void;
    onGlobalDelete: (ids: string[]) => void;
}

export const DeleteMessagesModal: React.FC<DeleteMessagesModalProps> = ({
    messages,
    onClose,
    onLocalDelete,
    onGlobalDelete,
}) => {
    const lang = useLang();
    const pluralLang = useLangPlural();

    return (
        <Modal 
            onClose={onClose}
            title={lang("Modal.DeleteMessageTitle")}
            subtitle={(
                `${lang("Modal.DeleteMessageSubtitle")} `
                + `${numeral(messages.length, pluralLang("Misc.Messages"))}?`
            )}
            
            actions={[{
                children: lang("Modal.DeleteMessageOption1"),
                negative: true,
                onClick: () => onGlobalDelete(messages)
            }, {
                children: lang("Modal.DeleteMessageOption2"),
                negative: true,
                onClick: () => onLocalDelete(messages)
            }, {
                children: lang("Misc.Cancel"),
            }]}
        />
    )
}

type DeleteDialogModalProps = ModalWindow & {
    dialog: ApiDialog;
    onLocalDelete: (dialog: ApiDialog) => void;
    onGlobalDelete: (dialog: ApiDialog) => void;
}

export const DeleteDialogModal: React.FC<DeleteDialogModalProps> = ({
    dialog,
    onClose,
    onLocalDelete,
    onGlobalDelete,
}) => {
    const [ checked, setChecked ] = useState<boolean>(false);
    const [ isLoading, setIsLoading ] = useState<boolean>(false);

    const handleDeleteClick = (callback: (dialog: ApiDialog) => void) => {
        setIsLoading(true);
        
        callback(dialog);
    } 

    const lang = useLang();
    
    return (
        <Modal 
            avatar={dialog.profile}
            className={createClassName("DeleteDialogModal", isLoading && "loading")}
            onClose={onClose}
            title={lang("Modal.DeleteDialogTitle")}
            subtitle={!isLoading 
                ? (<>
                    {lang("Modal.DeleteDialogSubtitle")}
                    <Checkbox 
                        checked={checked}
                        onChange={setChecked}
                        label={lang("Misc.ImSure")}
                    />
                </>)
                : <Loader subtitle="Удаление..." />
            }

            actions={!isLoading ? [{
                children: lang("Modal.DeleteMessageOption1"),
                negative: true,
                disabled: !checked,
                isClosing: false,
                onClick: () => handleDeleteClick(onGlobalDelete)
            }, {
                children: lang("Modal.DeleteMessageOption2"),
                negative: true,
                disabled: !checked,
                isClosing: false,
                onClick: () => handleDeleteClick(onLocalDelete)
            }, {
                children: lang("Misc.Cancel"),
            }] : []}
        />
    )
} 