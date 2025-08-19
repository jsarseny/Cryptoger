import React, {
    useRef,
    useState,
    Fragment,
    RefObject,
    useEffect,
    MouseEvent,
    useContext,
    useCallback,
} from "react";

import {  
    ApiUser,
    ApiMessage,
    ApiIDBDialog
} from "../../api/types";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import useLang from "../../hooks/useLang";
import ApiCache from "../../api/lib/cache";
import ApiIndexedDB from "../../api/lib/idb";
import smoothScroll from "../../utils/smoothScroll";
import groupMessages from "./helpers/groupMessages";
import useHistoryBack from "../../hooks/useHistory";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";

import {debounce} from "../../utils/schedulers";
import {getFlexDate } from "../../utils/date";
import {senderGroup} from "./helpers/groupMessages";
import {readMessages} from "../../modules/common/dialogs";
import {selectDialogId} from "../../modules/selectors/dialogs";
import {focusMessageInput} from "./composer/Composer";
import {selectDialogMessages} from "../../modules/selectors/messages";
import {MainContextDestructor} from "../main/helpers/mainContext";
import {ComposerStateDispatch} from "../main/MiddleColumn";

import Avatar from "../common/Avatar";
import Message from "./message/Message";
import ScrollButton from "../common/ScrollButton";
import InfiniteScroll from "../ui/InfiniteScroll";
import ContextMenu, {MenuItem} from "../ui/ContextMenu";

import "./MessagesList.scss";

type OwnProps = {
    dialogId: number;
    dialogProfile: ApiUser;
    preloadMessages: number;
    shouldAvatars: boolean;
}
interface ComponentState {
    messages: ApiMessage[];
    dialog: ApiIDBDialog | null;
    profile: ApiUser;
    preloadCount: number;
    preloadOffset: number;
}

export const scrollIntoLastMessage = (containerRef?: RefObject<HTMLElement>) => {
    const container = (containerRef ? containerRef.current : document.querySelector(".MessagesList")) as HTMLElement;
    if (!container) return;

    const groupElements = container.querySelectorAll<HTMLDivElement>(".group-by-date");
    const lastGroupElement = groupElements && groupElements[groupElements.length - 1];

    if (!lastGroupElement) return;

    return smoothScroll(container!, lastGroupElement, "end", 25);
}

const MessagesList: React.FC<OwnProps> = ({
    dialogId,
    dialogProfile,
    preloadMessages,
    shouldAvatars
}) => {
    const { context, setContext }: MainContextDestructor = useContext(Context);
    const { ComposerState, setComposerState }: ComposerStateDispatch = useContext(Context);

    const portalsRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const messagesListRef = useRef<HTMLDivElement>(null);

    const [ shouldScrollButton, setShouldScrollButton ] = useState<boolean>(false);
    const [ state, setState ] = useState<ComponentState>({
        messages: [],
        dialog: null,
        profile: dialogProfile,
        preloadCount: preloadMessages,
        preloadOffset: 0
    });

    const env = ENV.get();
    const lang = useLang();

    const stopEvent = (e: React.SyntheticEvent) => {
        e.preventDefault();
        e.stopPropagation();
    }

    const handleLoadMessages = async (customId?: number) => {
        customId = customId || dialogId;

        const dialog = await selectDialogId(customId);
        if (!dialog) return;

        var messages = await selectDialogMessages(customId);
        messages = messages.reverse();

        setState(prev => ({
            ...prev,
            dialog,
            messages
        }));
    }

    const handleDateFocus = (startAt: number) => {
        const element = document.querySelector(`.group-by-date[data-start="${startAt}"]`) as HTMLElement;
        if (!element) return;

        return smoothScroll(containerRef.current!, element, "start");
    }

    const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
        const container = e.currentTarget;
        if (!container) return setShouldScrollButton(false);

        let previousNotchData = ComposerState.shouldShowNotch;
        let scrollTop = container.scrollTop + container.offsetHeight;
        let shouldScrollButton = container.scrollHeight - scrollTop > 150;

        setShouldScrollButton(shouldScrollButton);

        if (
            env.isMobile
            || previousNotchData === shouldScrollButton
        ) return;
        
        setComposerState(prev => ({
            ...prev,
            shouldShowNotch: shouldScrollButton
        }));
    }, [ComposerState.shouldShowNotch]);

    const handleScrollDown = (read = false) => {
        scrollIntoLastMessage(containerRef);

        if (
            read
            && state.dialog
            && state.dialog.unread.length > 0
        ) readMessages(dialogId, [], true);
    }

    const handleMessageSelect = (messageId: string) => {
        var messages = ComposerState.selectedMessages;
        if (messages.includes(messageId)) {
            var index = messages.indexOf(messageId);

            messages.splice(index, 1);
        } else messages.push(messageId);

        return setComposerState(prev => ({ ...prev, selectedMessages: messages }));
    }

    const handleMessageContextMenu = (e: MouseEvent<HTMLElement>, message: ApiMessage | null) => {
        if (message?.id == ComposerState.contextedMessage?.message.id) console.log();

        setComposerState(prev => ({
            ...prev,
            contextedMessage: message ? {
                message,
                triggerX: e.clientX,
                triggerY: e.clientY
            } : null
        }));
    }

    const handleCloseContextMenu = debounce(() => {
        setComposerState(prev => ({
            ...prev,
            contextedMessage: null
        }));
    }, 100, false);

    const setEmbeddedMessage = (embeddedId: string | null, editableId?: string | null) => {
        if (embeddedId || editableId) focusMessageInput();

        setComposerState(prev => ({
            ...prev,
            message: {
                ...prev.message,
                embeddedId: embeddedId,
                editableId: editableId || null
            }
        }));
    }

    useEffect(() => {
        const handler = () => {
            setContext(prev => {
                handleLoadMessages(prev.dialogId);
                return prev;
            });
        }

        ApiIndexedDB.onStoreChange("dialogs", handler);
        ApiIndexedDB.onStoreChange("messages", handler);
    }, []);

    useEffect(() => {
        setState(prev => ({
            ...prev,
            messages: [],
            preloadOffset: 0
        }));

        handleLoadMessages().then(() => {
            const container = containerRef.current;
            if (!container) return;

            return container.scroll({ top: container.scrollHeight });
        });
    }, [dialogId]);

    useEffect(() => {
        const shouldScroll = !shouldScrollButton;

        if (shouldScroll) return handleScrollDown();
    }, [state.messages]);

    useEffect(() => {
        return setState(prev => ({
            ...prev,
            profile: dialogProfile,
            preloadCount: preloadMessages
        }));
    }, [dialogId, dialogProfile, preloadMessages, shouldAvatars]);

    useEffect(() => ComposerState.isSelectionMode ? keyboardListeners({ 
        onEsc: debounce(() => setComposerState(prev => ({ 
            ...prev,
            selectedMessages: [],
            isSelectionMode: false
        })), 200, false)
    }) : undefined, [ComposerState.isSelectionMode]);

    useHistoryBack({
        isActive: ComposerState.isSelectionMode,
        onBack: debounce(() => setComposerState(prev => ({ 
            ...prev, selectedMessages: [], isSelectionMode: false
        })), 200, false)
    });

    const renderSenders = (senders: senderGroup[]) => {
        return senders.map((sender, senderIndex) => {
            if (!sender.length) return;
            const isOwn = (sender[0].from === Number(ApiCache.c.private.userId));

            return (
                <div className={createClassName("group-by-sender", isOwn && "own")} key={senderIndex}>
                    {shouldAvatars && (
                        <div className="avatar-track">
                            <Avatar user={state.profile} micro shouldView={false} />
                        </div>
                    )}
                    <div className="messages-group">
                        {sender.map((message, messageIndex, arr) => {
                            return <Message
                                key={messageIndex}
                                message={message}
                                isOwn={isOwn}
                                isSelected={ComposerState.selectedMessages.includes(message.id)}
                                isSelectionMode={ComposerState.isSelectionMode}
                                isFocused={ComposerState.contextedMessage?.message.id == message.id}
                                hasSenderName={!messageIndex}
                                hasAppendix={(arr.length - 1) == messageIndex}
                                onContextMenu={handleMessageContextMenu}
                                onSelect={handleMessageSelect}
                                onReply={setEmbeddedMessage}
                            />
                        })}
                    </div>
                </div>
            );
        });
    }

    const renderDates = (messages: ApiMessage[]) => {
        const groups = groupMessages(messages);

        return (
            <Fragment>
                {groups.map((date, dateIndex) => {
                    return <div
                        className="group-by-date"
                        data-start={date.startAt}
                        key={dateIndex}
                    >
                        <div className="date-mark">
                            <span
                                title="Focus on date"
                                onClick={() => handleDateFocus(date.startAt)}
                                children={getFlexDate(lang, date.startAt, true)}
                            />
                        </div>
                        {renderSenders(date.senderGroups)}
                    </div>
                })}
            </Fragment>
        );
    }

    const renderMessageContextMenu = () => {
        var { contextedMessage, deleteMessages } = ComposerState;
        var current = contextedMessage;

        if (!current) return;

        var id = current.message.id;
        var isOwn = (current.message.from === Number(ApiCache.c.private.userId));

        return (
            <ContextMenu
                open={true}
                target={1}
                container={portalsRef.current!}
                originX={current.triggerX}
                originY={current.triggerY}
                onClose={handleCloseContextMenu}
            >
                <MenuItem children={lang("Middle.MessageContextReply")} icon="reply" onClick={() => setEmbeddedMessage(id)} />
                {isOwn && <MenuItem children={lang("Middle.MessageContextEdit")} icon="edit" onClick={() => setEmbeddedMessage(null, id)} />}
                <MenuItem children={lang("Middle.MessageContextCopyText")} icon="content_copy" />
                <MenuItem children={lang("Middle.MessageContextSelect")} icon="check_circle" onClick={() => handleMessageSelect(id)}/>
                <MenuItem children={lang("Middle.MessageContextDelete")} icon="delete" negative onClick={() => deleteMessages([current!.message.id])} />
            </ContextMenu>
        );
    }

    return (
        <Fragment>
            <div
                ref={portalsRef}
                className={createClassName("middle-portals", !!ComposerState.contextedMessage && "open")}
                onContextMenu={stopEvent}
            >
                {renderMessageContextMenu()}
            </div>

            <InfiniteScroll
                componentRef={containerRef}
                onLoadMore={() => void 0}
                onScroll={handleScroll}
                className={createClassName(
                    "MessagesList custom-scroll",
                    shouldAvatars ? "with-avatars" : "no-avatars",
                    ComposerState.isSelectionMode && "select-messages"
                )}
            >
                <div className="messages-stack" ref={messagesListRef}>
                    {renderDates(state.messages)}
                </div>
            </InfiniteScroll>

            <ScrollButton
                direction="bottom"
                open={shouldScrollButton}
                badge={state.dialog && !!state.dialog.unread.length ? state.dialog.unread.length : undefined}
                onClick={() => handleScrollDown(true)}
            />
        </Fragment>
    )
}

export default MessagesList;