import React from "react";
import useLang from "../../../hooks/useLang";
import { ApiMessage } from "../../../api/types";
import { getTime } from "../../../utils/date";

import "./MessageMeta.scss";

type OwnProps = {
    message: ApiMessage;
    onClick?: (messageId: string) => void;
}

const MessageMeta: React.FC<OwnProps> = function({ message, onClick }) {
    const lang = useLang();

    var date = new Date(message.time)
    const time = getTime(+date);
    const detailedTime = `${date.toDateString()} ${date.toLocaleTimeString()}`;

    const editedTime = message.editedTime && new Date(message.editedTime);
    const editedDetailedTime = editedTime && `${editedTime.toDateString()} ${editedTime.toLocaleTimeString()}`;

    const title = `${detailedTime}\n${editedTime ? `Edited: ${editedDetailedTime}` : ""}`

    return (
        <span 
            className="message-meta" 
            title={title}
            onClick={onClick && (() => onClick(message.id))}
        >
            {editedTime && <div className="edited">{lang("Misc.Edited")}</div>}
            <div className="time" >{time}</div>
        </span>
    );
}

export default MessageMeta;