import React, { Fragment } from "react";
import { ApiUser } from "../../api/types/users";
import createClassName from "../../utils/createClassName";

import Media from "./Media";

import "./Avatar.scss";

type NoAvatarProps = {
    user: ApiUser;
}

export const NoAvatar: React.FC<NoAvatarProps> = ({ user }) => {
    var fullname = "string" == typeof user.fullname ? user.fullname : "?"
    var [name, surname] = fullname.split(" ");
    surname = surname ? surname[0] : "";

    return (
        <div className="NoAvatar">
            {name[0] + surname}
        </div>
    );
}

type OwnProps = {
    user: ApiUser | null;
    withOnline?: boolean;
    shouldView?: boolean;
    mini?: boolean;
    micro?: boolean;
}

const Avatar: React.FC<OwnProps> = ({ 
    user,
    withOnline,
    shouldView = true,
    mini,
    micro
}) => {
    const ANONYMOUS_URL = "./no-avatar.png";

    const fullClassName = createClassName(
        "Avatar",
        mini && "mini",
        micro && "micro"
    );

    const renderAvatar = () => {
        if (!user) return <img />
        return (
            <Fragment>
                {user.photo 
                    ? <Media imageURL={user.photo || ANONYMOUS_URL} alt={user.fullname} shouldView={shouldView} round />
                    : <NoAvatar user={user} />
                }
                {withOnline && user.online && <i className="online-mark" />}
            </Fragment>
        );
    }

    return (
        <div className={fullClassName}>
            <div className="AvatarInner">
                {renderAvatar()}
            </div>
        </div>
    );
}

export default Avatar;