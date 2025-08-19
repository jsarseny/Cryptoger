import React, { useContext } from "react";
import Context from "../../../utils/context";
import { MainContextDestructor } from "../../main/helpers/mainContext";

import "./MessageSenderName.scss";

const MessageSenderName: React.FC = function() {
    const { context, setContext }: MainContextDestructor = useContext(Context);
    const current = context.current;

    const handleClick = function() {
        if (context.isRightColumnActive) return;

        setContext(prev => ({
            ...prev,
            isRightColumnActive: true
        }));
    }

    return (
        <div className="sender-name" onClick={handleClick} title="Open user profile">
            {current.user && current.user.fullname.split(" ")[0]}
        </div>
    );
}

export default MessageSenderName;