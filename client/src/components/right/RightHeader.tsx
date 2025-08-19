import React, { useContext } from "react";

import useLang from "../../hooks/useLang";
import Context from "../../utils/context";
import { MainContextDestructor } from "../main/helpers/mainContext";

import Icon from "../ui/Icon";
import Ripple from "../ui/Ripple";
import ContextMenu, { MenuItem } from "../ui/ContextMenu";

import "./RightHeader.scss";

const RightHeader: React.FC = function() {
    const lang = useLang();
    const { setContext }: MainContextDestructor = useContext(Context);

    const handleCloseColumn = function() {
        return setContext(prev => ({
            ...prev,
            isRightColumnActive: false
        }));
    }

    return (
        <div className="RightHeader header">
            <div className="profile-header">
                <div className="profile-header-tool ripple" onClick={handleCloseColumn} aria-label="Close Profile">
                    <Icon icon="close" />
                    <Ripple />
                </div>
                <div className="profile-header-title">{lang("Right.ProfileTitle")}</div>
                <div className="profile-header-tool ripple" aria-label="Profile Options">
                    <Icon icon="more_vert" />

                    <ContextMenu ripple>
                        <MenuItem icon="lock">Block User</MenuItem>
                        <MenuItem icon="delete" negative>Delete Dialog</MenuItem>
                    </ContextMenu>
                </div>
            </div>
        </div>
    );
}

export default RightHeader;