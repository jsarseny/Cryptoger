import React, { useState, Fragment } from "react";

import useLang from "../../hooks/useLang";
import ApiCache from "../../api/lib/cache";
import createClassName from "../../utils/createClassName";

import { ApiDialog } from "../../api/types/dialogs";
import { ApiMessage } from "../../api/types";
import { getFlexDate } from "../../utils/date";
import { renderMessageText } from "./helpers/renderMessageText";

import Icon from "../ui/Icon";
import Badge from "./Badge";
import Ripple from "../ui/Ripple";
import Avatar from "./Avatar";
import ActivityStatus from "./ActivityStatus";

import "./DialogWidget.scss";

type OwnProps = {
    dialog: ApiDialog;
    active: boolean;
    isFocused: boolean;
    customMessage?: ApiMessage;
    onContext: (e: React.MouseEvent, dialog: ApiDialog) => void;
    onClick: (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => void;
} 

const DialogWidget: React.FC<OwnProps> = ({ 
    dialog,
    active,
    customMessage,
    isFocused,
    onContext,
    onClick
}) => {
    const { forward_message, profile, unread } = dialog;
    const hasMessages = Boolean(forward_message);

    const lang = useLang();
    var parsedFullname = profile?.fullname;

    if ("string" !== typeof parsedFullname) {
        // @ts-ignore
        parsedFullname = parsedFullname?.props?.text as string;
    }

    const handleContextMenu = (e: React.MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();

        onContext(e, dialog);
    }

    const renderSubtitle = () => {
        if (dialog.activity) return <ActivityStatus type={dialog.activity} />;

        const message = customMessage || forward_message;
        const parsedText = hasMessages && renderMessageText(message, undefined);

        return (
            <>
                {!customMessage && hasMessages && forward_message.from === ApiCache.get().private.userId && 
                    <><b>{lang("Misc.You")}</b>:&nbsp;</>
                }

                <span className={createClassName("last-message no-line-break", !hasMessages && "void")}>
                    {hasMessages ? parsedText : lang("Misc.NoMessages")}
                </span>
            </>
        );
    }

    const isMuted = !dialog.notifications;

    const fullClassName = createClassName(
        "DialogWidget", 
        "ripple",
        isMuted && "muted",
        isFocused && "focused",
        active && "active"
    );

    return (
        <div 
            className={fullClassName} 
            title={parsedFullname} 
            onContextMenu={handleContextMenu}
            onClick={onClick}
        >
            <div className="photo">
                <Avatar user={profile} />
            </div>

            <div className="info">
                <div className="title">
                    <div className="fullname">
                        { parsedFullname }
                        { profile?.verify && <Icon icon="verified" className="verify" /> }
                        { isMuted && <Icon icon="notifications_off" className="mute" />}
                    </div>

                    <div className="date">{hasMessages && getFlexDate(lang, forward_message.time)}</div>
                </div>

                <div className="subtitle">
                    <div className="forward">
                        {renderSubtitle()}
                    </div>

                    <div className="meta">
                        { !customMessage && !!unread.length && <Badge children={unread.length} muted={isMuted} /> }
                    </div>
                </div>
            </div>

            <Ripple />
        </div>
    );
}

export default DialogWidget;