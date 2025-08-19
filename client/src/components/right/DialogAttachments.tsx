import React from "react";

import useLang from "../../hooks/useLang";
import numeral from "../../utils/numeral";

import Icon from "../ui/Icon";
import Media from "../common/Media";
import NothingFound from "../common/NothingFound";

import "./DialogAttachments.scss";

const DialogAttachments: React.FC = () => {
    const lang = useLang();
    const media = new Array(0).fill({});

    return (
        <div className="DialogAttachments">
            <div className="title">
                <Icon icon="filter" />
                <span className="text">{lang("Right.ProfileSharedMedia")}</span>
            </div>

            {(!media || media.length < 1) && <NothingFound 
                icon="no_photography"
                text={lang("Right.ProfileSharedMediaNothing")}
            />}

            {media.length > 0 && (
                <React.Fragment>
                    <div className="shared-media-grid">
                        {media.map((media, i) => {
                            return (
                                <div className="media" key={i}>
                                    <Media imageURL="https://sun9-21.userapi.com/impg/2VLyNcxlOOzYaAmtcS6Ce0tVhU1P7CMNAZk0LA/uTgp2zd7VVg.jpg?size=1024x674&quality=96&sign=b296dc52e7c63000662ce10b091914c8&type=album" />
                                </div>
                            );
                        })}
                    </div>
                    <span className="no-more">
                        You have viewed all {media.length} {numeral(media.length, [ "attachment", "attachments" ])}
                    </span>
                </React.Fragment>
            )}
        </div>
    );
}

export default DialogAttachments;