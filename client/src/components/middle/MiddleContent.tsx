import React, { useContext } from "react";
import Context from "../../utils/context";
import { MainContextDestructor } from "../main/helpers/mainContext";

import MessagesList from "./MessagesList";

import "./MiddleContent.scss";

const SHOULD_RENDER_AVATARS = false;
const PRELOAD_MESSAGES_COUNT = 25;

const MiddleContent: React.FC = function() {
    const { context }: MainContextDestructor = useContext(Context);
    const current = context.current;

    const dialogId = context.dialogId;

    return (
        <div className="MiddleContent">
            {current.user && (
                <MessagesList
                    dialogId={dialogId}
                    dialogProfile={current.user}
                    preloadMessages={PRELOAD_MESSAGES_COUNT}
                    shouldAvatars={SHOULD_RENDER_AVATARS}
                />
            )}
        </div>
    );
}

export default MiddleContent;