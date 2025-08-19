import React, { 
    useEffect,
    useContext,
    useCallback
} from "react";

import { 
    editMessage, 
    sendMessage, 
    setActivityStatus 
} from "../../../modules/common/messages";

import ENV from "../../../utils/environment";
import Context from "../../../utils/context";
import useLang from "../../../hooks/useLang";
import renderText from "../../common/helpers/renderText";
import useSettings from "../../../hooks/useSettings";
import useHistoryBack from "../../../hooks/useHistory";
import createClassName from "../../../utils/createClassName";
import keyboardListeners from "../../../utils/keyboardListeners";
import createAttachment, { Attachment } from "../helpers/createAttachment";
import parseMessageInput, { isEmptyInput } from "../helpers/messageText";

import { debounce } from "../../../utils/schedulers";
import { insertHtmlInSelection } from "../../../utils/selection";
import { MainContextDestructor } from "../../main/helpers/mainContext";
import { ComposerState, ComposerStateDispatch } from "../../main/MiddleColumn";
import { MessageState, MESSAGE_ATTACHMENTS_LIMIT } from "../MiddleFooter";

import Icon from "../../ui/Icon";
import Button from "../../ui/Button";
import EmojiPicker from "./EmojiPicker";
import SVGAppendix from "../../common/SVGAppendix";
import EmbeddedMessage from "./EmbeddedMessage";
import AttachmentsList from "./AttachmentsList";
import MessageSelectToolbar from "./MessageSelectToolbar";
import MessageInput, { isSelectionInsideInput } from "./MessageInput";

import "./Composer.scss";

export const focusMessageInput = (strict = true) => {
    if (ENV.get().isMobile && !strict) return;

    const input = document.getElementById("message-input");
    if (!input) return;

    input.focus();
}

export const blurMessageInput = (strict = true) => {
    if (ENV.get().isMobile && !strict) return;

    const input = document.getElementById("message-input");
    if (!input) return;

    input.blur();
}

export const setMessageInputHtml = (html: string) => {
    const input = document.getElementById("message-input");
    if (!input) return;

    input.innerHTML = html;
}

const ACTIVITY_TIMEOUT = 5000;

const activityState = {
    time: 0,
    dialogId: 0,
    reset() {
        this.dialogId = 0;
        this.time = 0;
    }
};

const Composer: React.FC = () => {
    const { context }: MainContextDestructor = useContext(Context);
    const { ComposerState, setComposerState }: ComposerStateDispatch = useContext(Context);

    const lang = useLang();

    const env = ENV.get();
    const settings = useSettings();
    const message = ComposerState.message;

    const setMessage = (
        fn: (prev: MessageState) => MessageState
    ) => {
        return setComposerState(prev => ({
            ...prev,
            message: fn(prev.message)
        }));
    }

    const clearComposer = () => {
        activityState.reset();

        setMessage(prev => ({
            ...prev,
            text: "",
            embeddedId: null,
            editableId: null
        }));

        var input = document.getElementById("message-input");
        input!.innerHTML = "";

        focusMessageInput();
        handleDeleteManually(null);
    }

    const insertHtmlAndUpdateCursor = useCallback((newHtml: string) => {
        const selection = window.getSelection()!;
        let messageInput: HTMLDivElement;
        const inputId = "message-input";

        messageInput = document.getElementById(inputId)! as HTMLDivElement;
    
        if (selection.rangeCount) {
            const selectionRange = selection.getRangeAt(0);

            if (isSelectionInsideInput(selectionRange, inputId)) {
                insertHtmlInSelection(newHtml);

                return messageInput.dispatchEvent(new Event("input", { bubbles: true }));
            }
        }
    
        setMessageInputHtml(`${messageInput.innerHTML!}${newHtml}`);
    
        requestAnimationFrame(() => {
            focusMessageInput(false);
        });
    }, []);

    // Messages
    const handleMessageUpdate = (html: string) => {
        setMessage(prev => ({
            ...prev,
            text: html
        }));

        if (isEmptyInput(html)) return;

        let now = +new Date();
        if (
            now - activityState.time >= ACTIVITY_TIMEOUT
            || activityState.dialogId != context.dialogId 
        ) {
            activityState.time = now;
            activityState.dialogId = context.dialogId;

            setActivityStatus(context.dialogId, "typing");
        }
    }

    const handleMessageSend = async () => {
        setComposerState(prev => ({...prev, isSendingProgress: true }));

        const { attachments, embeddedId } = message;
        const { text, entities } = parseMessageInput(message.text);

        clearComposer();
        
        const messageRequest = await sendMessage(context.dialogId, { 
            text,
            embeddedId,
            attachments,
            entities: entities || [],
        });

        if (!messageRequest) console.warn("Failed to send message", { 
            dialogId: context.dialogId,
            text,
            attachments
        });

        setComposerState(prev => ({...prev, isSendingProgress: false }));
    }

    const handleMessageEdit = async () => {
        setComposerState(prev => ({...prev, isSendingProgress: true }));

        const { attachments, embeddedId } = message;
        const { text, entities } = parseMessageInput(message.text);

        clearComposer();

        const messageRequest = await editMessage(message.editableId!, { 
            text,
            embeddedId,
            attachments,
            entities: entities || []
        }, false);

        if (!messageRequest) console.warn("Failed to edit message", { 
            dialogId: context.dialogId,
            text,
            attachments
        });

        setComposerState(prev => ({...prev, isSendingProgress: false }));
    }

    const clearSelectionMode = () => {
        return setComposerState(prev => ({
            ...prev,
            selectedMessages: [],
            isSelectionMode: false
        }));
    }

    const setEmbeddedMessage = (messageId: string | null) => {
        let editableId = !messageId ? null : message.editableId;

        if (messageId) focusMessageInput();

        setMessage(prev => ({
            ...prev,
            editableId,
            embeddedId: messageId,
        }));
    }

    const handleEmojiSelect = (emoji: string) => {
        const newHtml = renderText(emoji, ["escape_html", "emoji_html", "br_html"]).join("").replace(/\u200b+/g, "\u200b");

        insertHtmlAndUpdateCursor(newHtml);
    }

    // Attachments
    const focusFileInput = () => document.getElementById("message-file-input")?.click();
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (message.attachments.length >= MESSAGE_ATTACHMENTS_LIMIT) return false;
        const input = e.target as HTMLInputElement;

        ComposerState.buildAttachment(ComposerState, input.files);
        return input.value = "";
    }

    const handleBuildAttachment = (state: ComposerState, files: FileList | File[] | null) => {
        if (!files) return false;
        const message = state.message;

        if (message.attachments.length >= MESSAGE_ATTACHMENTS_LIMIT) return false;
        const limit = MESSAGE_ATTACHMENTS_LIMIT - message.attachments.length;

        return setComposerState(prev => ({
            ...prev,
            message: {
                ...prev.message,
                attachments: message.attachments.concat(Array.from(files).slice(0, limit).map(file => {
                    return createAttachment(file);
                }))
            }
        }));
    }

    const handleDeleteManually = (id: string | null) => {
        function allPredicate(attachment: Attachment) {
            URL.revokeObjectURL(attachment.blob);
            return attachment === null;
        }
        function idPredicate(attachment: Attachment) {
            if (attachment.id === id) URL.revokeObjectURL(attachment.blob);
            return attachment.id !== id;
        }

        return setMessage(prev => ({
            ...prev,
            attachments: prev.attachments.filter(id === null ? allPredicate : idPredicate)
        }));
    }

    useEffect(() => {
        setComposerState(prev => ({
            ...prev,
            buildAttachment: handleBuildAttachment
        }));
    }, []);

    const debounceCloseEmbeddedMessage = debounce(() => setEmbeddedMessage(null), 250, false);

    useEffect(() => {
        var isEmbeddedMessage = !!ComposerState.message.embeddedId || !!ComposerState.message.editableId

        if (!isSelectionMode && isEmbeddedMessage) {
            return keyboardListeners({
                onEsc: debounceCloseEmbeddedMessage
            });
        } else return undefined;
    }, [
        ComposerState.isSelectionMode, 
        ComposerState.message.embeddedId,
        ComposerState.message.editableId,
    ]);

    useHistoryBack({
        isActive: !ComposerState.isSelectionMode 
            && (!!ComposerState.message.embeddedId || !!ComposerState.message.editableId),
        onBack: debounceCloseEmbeddedMessage
    });
    
    const isSelectionMode = ComposerState.isSelectionMode;
    const isLoadingSend = ComposerState.isSendingProgress;

    const isComposerLowDetail = 
        env.isMobile 
        || env.isSingleColumnLayout
        || !settings.bubbleInterface
    const isEmbeddedOpen = 
        !isSelectionMode 
        && (Boolean(ComposerState.message.embeddedId) || Boolean(ComposerState.message.editableId));

    const isEmbeddedEditable = Boolean(message.editableId);
    const allowSending = !!message.text.length || !!message.attachments.length;
    const allowFileChoosing = message.attachments.length < MESSAGE_ATTACHMENTS_LIMIT;

    const sendButtonAction = isEmbeddedEditable ? handleMessageEdit : handleMessageSend;

    const attachmentsLabelClassName = createClassName(
        "message-tool attachments",
        message.attachments.length >= MESSAGE_ATTACHMENTS_LIMIT && "disabled"
    );
    const sendButtonClassName = createClassName(
        "message-send-button",
        allowSending && "can-send",
        isComposerLowDetail && "solid",
        isEmbeddedEditable && "confirm-edit"
    );

    const FileSelector: React.FC = () => (
        <label className="file-selector">
            <input 
                id="message-file-input"
                className=""
                type="file" 
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                disabled={message.attachments.length >= 2} 
            />
        </label>
    );

    return (
        <div className={createClassName(
            "Composer",
            isSelectionMode && "select-messages"
        )}>
            <div className="message-compose">
                <div className="message-input">
                    {!isComposerLowDetail && <SVGAppendix />}

                    <MessageSelectToolbar 
                        open={isSelectionMode}
                        selectedMessages={ComposerState.selectedMessages}
                        onClose={clearSelectionMode}
                        onReply={setEmbeddedMessage}
                        onDelete={ComposerState.deleteMessages}
                    />

                    <EmbeddedMessage 
                        mode={isEmbeddedEditable ? "edit" : "reply"}
                        messageId={isEmbeddedEditable ? message.editableId : message.embeddedId}
                        open={isEmbeddedOpen}
                        onClose={() => setEmbeddedMessage(null)}
                    />

                    <div className="message-input-static">
                        <Button 
                            color="transparent"
                            className="message-tool"
                            ariaLabel="Select emoji for message"
                        >
                            <Icon icon="sentiment_satisfied" />

                            <EmojiPicker onEmojiSelect={handleEmojiSelect} />
                        </Button>

                        <div className="message-input-text">
                            <MessageInput 
                                text={message.text}
                                placeholder={lang("Middle.ComposerPlaceholder")}
                                onUpdate={handleMessageUpdate}
                                onSend={sendButtonAction}
                                onFilePaste={files => handleBuildAttachment(ComposerState, files)}
                            />
                        </div>

                        <Button 
                            color="transparent"
                            ripple={allowFileChoosing}
                            className={attachmentsLabelClassName}
                            onClick={focusFileInput}
                            ariaLabel="Attach photo to message"
                            title={lang("Middle.ComposerSelectPhoto")}
                        >
                            <FileSelector />
                            <Icon icon="photo_camera" />
                        </Button>
                    </div>

                    <AttachmentsList 
                        attachments={message.attachments}
                        canSelectMore={allowFileChoosing}
                        onSelectMore={focusFileInput}
                        onDeleteAll={() => handleDeleteManually(null)}
                        onDeleteManually={handleDeleteManually}
                    />
                </div>

                <Button
                    ripple={isComposerLowDetail}
                    loading={isLoadingSend}
                    color="transparent"
                    disabled={!allowSending}
                    className={sendButtonClassName}
                    onClick={sendButtonAction}
                    ariaLabel="Send message"
                >
                    {!isLoadingSend && <>
                        <Icon icon="done" className="check" />
                        <i className="uil uil-message send" />
                    </>}
                </Button>
            </div>
        </div>
    );
}

export default Composer;