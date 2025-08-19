import React from "react";

import ENV from "../../../utils/environment";
import createClassName from "../../../utils/createClassName";

import { ApiMessage } from "../../../api/types";
import { parseEmojiOnlyString } from "../../../utils/emoji";
import { renderMessageText } from "../../common/helpers/renderMessageText";

import Icon from "../../ui/Icon";
import Embedded from "./Embedded";
import MessageMeta from "./MessageMeta";
import SVGAppendix from "../../common/SVGAppendix";
import MessageSenderName from "./MessageSenderName";
import MessageAttachments from "./MessageAttachments";

import "./Message.scss";

type OwnProps = {
    message: ApiMessage;
    isOwn: boolean;
    isSelected: boolean;
    isSelectionMode: boolean;
    isFocused: boolean;
    hasSenderName: boolean;
    hasAppendix: boolean;
    onReply: (messageId: string) => void;
    onSelect: (messageId: string) => void;
    onContextMenu: (e: React.MouseEvent<HTMLElement>, message: ApiMessage) => void;
}

const Message: React.FC<OwnProps> = ({
    message,
    isOwn,
    isSelected,
    isSelectionMode,
    isFocused,
    hasSenderName,
    hasAppendix,
    onReply,
    onSelect,
    onContextMenu
}) => {
    const { text, attachments, embeddedId } = message.content;
    const env = ENV.get()

    const stopEvent = (e: React.SyntheticEvent, callback?: (...args: any[]) => void) => {
        e.preventDefault();
        e.stopPropagation();

        if (callback) callback(e);
    }

    const handleCloseSelect = (e: React.MouseEvent<HTMLElement>) => {
        if (!isSelected) return;

        stopEvent(e);
        return onSelect(message.id);
    }

    const handleContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
        if (isFastSelection || isFocused) return;

        return onContextMenu(e, message);
    }

    const customEmojiShape = parseEmojiOnlyString(message.content.text);

    const isFastSelection = isSelected || isSelectionMode;
    const isEmojiContent = typeof customEmojiShape === "number";
    const hasAttachments = attachments && Boolean(attachments.length);
    const hasCornerAppendix = hasAppendix && !isEmojiContent;

    const shouldRenderSenderName = 
        hasSenderName 
        && !message.content.embeddedId 
        && !Boolean(attachments.length)
        && !isEmojiContent;

    const parsedText = renderMessageText(message, undefined);

    const clickAction = isFastSelection 
    ? onSelect.bind(null, message.id) 
    : env.isMobile ? handleContextMenu : undefined;

    const contextAction = env.isMobile ? onSelect.bind(null, message.id) : handleContextMenu;

    const fullClassName = createClassName(
        "Message",
        isOwn && "own",
        isFocused && "focused",
        isSelected && "selected",
        isEmojiContent && "emoji-only",
        hasCornerAppendix && "with-appendix",
        shouldRenderSenderName && "with-name",
        Boolean(customEmojiShape) && `emoji-custom-${customEmojiShape}`
    );

    return (
        <div 
            onClick={clickAction}
            className={fullClassName} 
            data-messageid={message.id} 
            onContextMenu={e => stopEvent(e, contextAction)}
            onDoubleClick={() => !isFastSelection && !env.isMobile && onReply(message.id)}
        >
            <div 
                onClick={handleCloseSelect}
                className="message-backdrop" 
                onDoubleClick={() => onReply(message.id)}
            />

            <div className="message-selector">
                <Icon icon="done" />
            </div>

            <div 
                onDoubleClick={stopEvent}
                className="message-content-inner"
            >
                {shouldRenderSenderName && <MessageSenderName />}

                {embeddedId && <Embedded embeddedId={embeddedId} />}
                
                <div className="content">
                    {hasAttachments && <MessageAttachments message={message} />}
                    <div className="inline">
                        <div className="text">
                            {parsedText}
                            <MessageMeta message={message} onClick={isFastSelection || env.isMobile ? undefined : onSelect} />
                        </div>
                    </div>
                </div>

                {hasCornerAppendix && <SVGAppendix />}
            </div>
        </div>
    );
}

export default Message;