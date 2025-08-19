import React, {
    useRef,
    useState,
    useEffect, 
    useContext
} from "react";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import useLang from "../../hooks/useLang";
import useTouchMove from "../../hooks/useTouchMove";

import { Attachment } from "../middle/helpers/createAttachment";
import { deleteMessage } from "../../modules/common/messages";
import { MainContextDestructor } from "./helpers/mainContext";
import { ApiMessage, ApiMessageEntity } from "../../api/types";

import { 
    blurMessageInput, 
    focusMessageInput, 
    setMessageInputHtml 
} from "../middle/composer/Composer";

import MiddleHeader from "../middle/MiddleHeader";
import MiddleFooter from "../middle/MiddleFooter";
import NothingFound from "../common/NothingFound";
import MiddleContent from "../middle/MiddleContent";
import MessageDropArea from "../middle/message/MessageDropArea";

import { DeleteMessagesModal } from "../common/modal";

import "./MiddleColumn.scss";

type contextedMessage = {
    message: ApiMessage;
    triggerX: number;
    triggerY: number;
}

export interface ComposerState {
    message: {
        text: string;
        attachments: Attachment[];
        embeddedId: string | null;
        editableId: string | null;
        entities: ApiMessageEntity[]
    }

    selectedMessages: string[];
    contextedMessage: contextedMessage | null;
    isSelectionMode: boolean;
    isSendingProgress: boolean;
    shouldShowNotch: boolean;

    buildAttachment: (state: ComposerState, files: FileList | File[] | null) => void;
    deleteMessages: (messagesId: string[]) => void;
}

export interface ComposerStateDispatch {
    ComposerState: ComposerState;
    setComposerState: React.Dispatch<React.SetStateAction<ComposerState>>;
}

const MiddleColumn: React.FC = () => {
    const GlobalContext: MainContextDestructor = useContext(Context);
    
    const containerRef = useRef<HTMLDivElement>(null);
    const [ deleteModal, setDeleteModal ] = useState<{ open: boolean; messages: string[] }>({
        open: false,
        messages: []
    }); 

    const env = ENV.get();
    const lang = useLang();

    const [ ComposerState, setComposerState ] = useState<ComposerState>({
        message: {
            text: "",
            attachments: [],
            embeddedId: null,
            editableId: null,
            entities: []
        },
        
        selectedMessages: [],
        contextedMessage: null,
        isSelectionMode: false,
        isSendingProgress: false,
        shouldShowNotch: false,

        buildAttachment: () => null,
        deleteMessages: (messageIds?: string[]) => {
            var messages = messageIds || ComposerState.selectedMessages;
            
            setDeleteModal({
                messages,
                open: true
            });
        }
    });

    const handleDrag = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();
    const handleFileSelect = (e: React.DragEvent<HTMLElement>) => ComposerState.buildAttachment(ComposerState, e.dataTransfer.files);

    useEffect(() => {
        focusMessageInput(false);
        setMessageInputHtml("");

        setComposerState(prev => ({ 
            ...prev, 
            selectedMessages: [],
            isSelectionMode: false,
            message: {
                ...prev.message,
                text: "",
                editableId: null,
                embeddedId: null,
                attachments: []
            }
        }));
    }, [GlobalContext.context.dialogId]);

    useEffect(() => {
        setComposerState(prev => ({
            ...prev,
            isSelectionMode: prev.selectedMessages.length > 0
        }));
    }, [ComposerState.selectedMessages.length]);

    useEffect(() => {
        if (!env.isMobile) return;

        const column = containerRef.current!;
        const LeftColumn = document.getElementsByClassName("LeftColumn")[0] as HTMLDivElement;

        var onMove = (deltaX: number) => {
            var margin = -5 * 16 + deltaX / 5;
            if (margin >= 0) margin = 0;

            LeftColumn.style.transition = "margin 0s";
            LeftColumn.style.marginLeft = `${margin}px`;
        }

        var onCancel = () => {
            blurMessageInput();
            
            LeftColumn.style.transition = "";
            LeftColumn.style.marginLeft = "";
        }

        useTouchMove({
            element: column,
            onMove,
            onCancel,
            onRightSlide() {
                onCancel();
                
                GlobalContext.setContext(prev => ({
                    ...prev,
                    isDialogActive: false
                }));
            },
        });
    }, []);

    const shouldRender = Boolean(GlobalContext.context.dialogId);

    return (
        <Context.Provider value={{
            ...GlobalContext,
            ComposerState,
            setComposerState
        }}>
            <div className="MiddleColumn" ref={containerRef}>
                <MiddleHeader />
                <div className="MiddleBody">
                    {shouldRender ? (
                        <>
                            <MiddleContent />
                            <MiddleFooter />

                            <div 
                                className="drop-area"
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                            >
                                <MessageDropArea onFileSelect={handleFileSelect} />
                            </div>
                        </>
                    ) : (
                        <div className="no-dialog">
                            <NothingFound 
                                text={lang("Middle.NoDialogTitle")}
                                description={lang("Middle.NoDialogSubtitle")}
                            />
                        </div>
                    )}
                </div>
            </div>

            {deleteModal.open && (
                <DeleteMessagesModal
                    messages={deleteModal.messages}
                    onGlobalDelete={ids => deleteMessage(ids, false)}
                    onLocalDelete={ids => deleteMessage(ids, true)}
                    onClose={() => setDeleteModal({ open: false, messages: [] })}
                />
            )}
        </Context.Provider>
    );
}

export default MiddleColumn;