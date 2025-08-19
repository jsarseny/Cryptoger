import React from "react";
import { ApiUser } from "../../api/types";

import Icon from "../ui/Icon";
import Ripple from "../ui/Ripple";
import Avatar from "./Avatar";

import "./UserWidget.scss";

type OwnProps = {
    user: ApiUser;
    onClick?: (e?: React.MouseEvent<HTMLDivElement>) => void;
}

const UserWidget: React.FC<OwnProps> = ({ user, onClick }) => {
    return (
        <div className="UserWidget ripple" onClick={onClick}>
            <div className="photo">
                <Avatar user={user} />
            </div>
            <div className="info">
                <div className="title">
                    <div className="fullname">
                        {user.fullname}
                        { user.verify && <Icon icon="verified" className="verify" /> }
                    </div>
                </div>
                <div className="subtitle">{user.username}</div>
            </div>
            <Ripple />
        </div>
    );
}

export default UserWidget;