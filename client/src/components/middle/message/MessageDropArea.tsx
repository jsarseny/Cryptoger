import React, {  
    useRef, 
    useState,
    useContext,
    useEffect
} from "react";

import useLang from "../../../hooks/useLang";
import Context from "../../../utils/context";
import useClickAway from "../../../hooks/useClickAway";
import useHistoryBack from "../../../hooks/useHistory";
import createClassName from "../../../utils/createClassName";
import keyboardListeners from "../../../utils/keyboardListeners";

import Icon from "../../ui/Icon";
import { ComposerStateDispatch } from "../../main/MiddleColumn";
import { MESSAGE_ATTACHMENTS_LIMIT } from "../MiddleFooter";

import "./MessageDropArea.scss";

type OwnProps = {
    onFileSelect: (e: React.DragEvent<HTMLElement>) => void;
}

const MessageDropArea: React.FC<OwnProps> = function({ onFileSelect }) {
    const { ComposerState }: ComposerStateDispatch = useContext(Context);

    const targetRef = useRef<HTMLDivElement>(null);

    const [ hovered, setHovered ] = useState<boolean>(false);
    const [ active, setActive ] = useState<boolean>(false);

    const lang = useLang();
    const stopEvent = function(e: any) {
        e.stopPropagation();
        e.preventDefault();
    }
    const close = () => {
        setActive(false);
        setHovered(false);
    }

    const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
        !active && setActive(true);
        setHovered(e.target == targetRef.current);
    }
    const handleDragLeave = function(e?: any, ) {
        e && stopEvent(e);
        return setHovered(false);
    }
    const handleDrop = function(e: React.DragEvent<HTMLElement>) {
        handleDragLeave(e);
        close();

        return onFileSelect(e);
    }

    useEffect(() => {
        const handleDocumentDragEnter = (e: DragEvent) => {
            !active && setActive(true);
            setHovered(e.target == targetRef.current);
        }

        window.ondragover = handleDocumentDragEnter
        window.ondragleave = handleDragLeave;
        window.ondrop = (e: DragEvent) => {
            handleDragLeave();
            close();
        }
    }, [ onFileSelect ]);

    useEffect(() => active ? keyboardListeners({
        onEsc: close
    }) : undefined, [ active ]);

    useHistoryBack({
        isActive: active,
        onBack: close
    });

    useClickAway(targetRef, close);

    const canAttachFile = ComposerState.message.attachments.length < MESSAGE_ATTACHMENTS_LIMIT;
    const fullClassName = createClassName(
        "MessageDropArea",
        !canAttachFile && "blocked",
        active && "active",
        hovered && "hovered"
    );

    return (
        <div
            ref={targetRef}
            className={fullClassName}
            onDrop={handleDrop}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragEnter}
        >
            <div className="widget">
                <div className="icon">

                    <Icon icon={canAttachFile ? "add_a_photo" : "error"} />
                </div>
                <div className="subtitle">
                    {canAttachFile 
                        ? lang("Middle.DropareaTitle")
                        : lang("Middle.DropareaLimitTitle")
                    }
                </div>
                <div className="subtitle">
                    {canAttachFile 
                        ? lang("Middle.DropareaSubtitle")
                        : lang("Middle.DropareaLimitSubtitle")
                    }
                </div>
            </div>
        </div>
    );
}

export default MessageDropArea;