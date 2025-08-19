import React from "react";

import useLang from "../../hooks/useLang";
import { ApiUser } from "../../api/types";

import Icon from "../ui/Icon";
import Media from "./Media";
import { NoAvatar } from "./Avatar";

import "./ProfileInfo.scss";

type OwnProps = {
    user: ApiUser;
}

const ProfileInfo: React.FC<OwnProps> = ({ user }) => {
    const lang = useLang()

    return (
        <div className="profile-info">
            {user.photo 
                ? <Media imageURL={user.photo || "./no-avatar.png"} alt={user.fullname} />
                : <NoAvatar user={user} />
            }
            <div className="profile-short-info">
                <div className="fullname">
                    {user.fullname}
                    {user.verify && <Icon icon="verified" className="verify" />}
                </div>
                <div className="online">{user.online ? lang("Misc.Online") : lang("Misc.Offline")}</div>
            </div>
        </div>
    );
}

export default ProfileInfo;