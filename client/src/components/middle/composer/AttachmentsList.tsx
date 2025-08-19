import React, { 
    Fragment, 
    useContext 
} from "react";

import Context from "../../../utils/context";
import useLang from "../../../hooks/useLang";
import createClassName from "../../../utils/createClassName";

import { MessageState } from "../MiddleFooter";
import { ComposerStateDispatch } from "../../main/MiddleColumn";

import Icon from "../../ui/Icon";
import Media from "../../common/Media";
import Ripple from "../../ui/Ripple";

import "./AttachmentsList.scss";

type OwnProps = {
    attachments: MessageState["attachments"];
    canSelectMore: boolean;
    onSelectMore: () => void;
    onDeleteManually: (id: string) => void;
    onDeleteAll: () => void;
}

const AttachmentsList: React.FC<OwnProps> = ({ 
    attachments,
    canSelectMore,
    onSelectMore,
    onDeleteManually,
    onDeleteAll
}) => {
    const lang = useLang();
    const { ComposerState }: ComposerStateDispatch = useContext(Context);

    const isOpen = !ComposerState.isSelectionMode && attachments.length > 0;
    const fullClassName = createClassName(
        "AttachmentsList",
        isOpen && "open"
    );
    const addButtonClassName = createClassName(
        "tool-button ripple",
        !canSelectMore && "disabled"
    );

    return (
        <div className={fullClassName}>
            {isOpen && (
                <Fragment>
                    <div className="title">{lang("Middle.ComposerAttachments")}:</div>
                    <div className="attachments">
                        <div className="track custom-scroll-x">
                            {attachments.map((attachment, i) => {
                                return (
                                    <div className="PhotoAttachment" key={i} title="View">
                                        <Media imageURL={attachment.blob} />

                                        <Icon 
                                            icon="close" 
                                            className="unpin" 
                                            title={lang("Middle.ComposerUnpin")} 
                                            onClick={() => onDeleteManually(attachment.id)} 
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        <div className="tools">
                            <div className={addButtonClassName} title={lang("Middle.ComposerAddMore")} onClick={onSelectMore}>
                                <Icon icon="add" />
                                {canSelectMore && <Ripple />}
                            </div>
                            <div className="tool-button ripple" title={lang("Middle.ComposerDiscardAll")} onClick={onDeleteAll}>
                                <Icon icon="close" />
                                <Ripple />
                            </div>
                        </div>
                    </div>
                </Fragment>
            )}
        </div>
    );
}

export default AttachmentsList;