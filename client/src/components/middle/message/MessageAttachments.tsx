import React from "react";
import { ApiMessage } from "../../../api/types";
import createClassName from "../../../utils/createClassName";

import Media from "../../common/Media";

import "./MessageAttachments.scss";

type OwnProps = {
    message: ApiMessage;
}

const MessageAttachments: React.FC<OwnProps> = function({ message }) {
    const media: string[] = [
        "http://localhost/upload/profile/1dae47a4.jpeg",
        "http://localhost/upload/profile/6fb7f7c2.gif"
    ];

    return (
        <div className={createClassName("MessageAttachments", media.length > 1 && "album")}>
            {media.map((item, i) => {
                return (
                    <div className="media" key={i}>
                        <Media imageURL={item} />
                    </div>
                );
            })}
        </div>
    )
}

export default MessageAttachments;