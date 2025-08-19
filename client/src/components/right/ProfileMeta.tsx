import React, { useContext } from "react";

import useLang from "../../hooks/useLang";
import Context from "../../utils/context";
import renderText from "../common/helpers/renderText";
import createClassName from "../../utils/createClassName";

import { ApiUser } from "../../api/types";
import { MainContextDestructor } from "../main/helpers/mainContext";

import Icon from "../ui/Icon";
import Ripple from "../ui/Ripple";
import ProfileInfo from "../common/ProfileInfo";

import "./ProfileMeta.scss";

type OwnProps = {
    user?: ApiUser;
}

const ProfileMeta: React.FC<OwnProps> = ({ user }) => {
    const lang = useLang();
    const { context }: MainContextDestructor = useContext(Context);

    const currentUser = user || context.current.user;

    if (!currentUser) return (<></>);

    const renderedBio = renderText(currentUser.description, [ "escape_html", "emoji" ]);

    const extraInfo = [{
        icon: "alternate_email",
        title: currentUser.username,
        subtitle: lang("Right.ProfileUsername"),
        aria: "Copy username to clipboard",
        action: () => void 0,
        ripple: true
    }, {
        icon: "info",
        title: renderedBio,
        action: null,
        subtitle: lang("Right.ProfileBio"),
    }];

    return (
        <div className="ProfileMeta">
            <ProfileInfo user={currentUser} />
            
            <div className="profile-extra">
                {extraInfo.map((extra, i) => {
                    return (
                        <div 
                            className={createClassName(
                                "extra-item", 
                                Boolean(extra.action) && "interactive",
                                Boolean(extra.action) && extra.ripple && "ripple"
                            )} 
                            key={i}
                            aria-label={extra.aria}
                        >
                            <div className="icon">
                                <Icon icon={extra.icon} />
                            </div>

                            <div className="value">
                                <div className="title">{extra.title}</div>
                                <div className="subtitle">{extra.subtitle}</div>
                            </div>

                            {extra.ripple && <Ripple />}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default ProfileMeta;