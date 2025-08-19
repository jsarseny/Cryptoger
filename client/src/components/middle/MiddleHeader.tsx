import React, { useContext } from "react";

import useLang from "../../hooks/useLang";
import Context from "../../utils/context";
import createClassName from "../../utils/createClassName";

import { ComposerStateDispatch } from "../main/MiddleColumn";
import { MainContextDestructor } from "../main/helpers/mainContext";

import Icon from "../ui/Icon";
import Ripple from "../ui/Ripple";
import Avatar from "../common/Avatar";
import ActivityStatus from "../common/ActivityStatus";
import ContextMenu, { MenuItem } from "../ui/ContextMenu";

import "./MiddleHeader.scss";

const MiddleHeader: React.FC = () => {
    const { ComposerState, setComposerState }: ComposerStateDispatch = useContext(Context);
    const { context, setContext }: MainContextDestructor = useContext(Context);

    const lang = useLang();
    const current = context.current

    const handleBackButton = () => {
        return setContext(prev => ({
            ...prev,
            isDialogActive: false
        }));
    }

    const handleProfileOpen = () => {
        if (context.isRightColumnActive) return false;
        return setContext(prev => ({
            ...prev,
            isRightColumnActive: !prev.isRightColumnActive
        }));
    }

    const handleToggleSelectionMode = () => {
        var isMode = ComposerState.isSelectionMode;

        return setComposerState(prev => ({
            ...prev,
            isSelectionMode: !isMode,
            selectedMessages: isMode ? [] : prev.selectedMessages
        }));
    }

    const renderStatus = () => {
        var dialog = current.dialogs.find(dialog => dialog.id == context.dialogId);

        if (dialog && dialog.activity) return <ActivityStatus type={dialog.activity} />;

        if (!current.user) return;
        
        return current.user.online ? lang("Misc.Online") : lang("Misc.Offline");
    }

    return (
        <div className="MiddleHeader header">
            {current.user && Boolean(context.dialogId) && (
                <div className="align">
                    <div className="tool ripple back" onClick={handleBackButton}>
                        <Icon icon="arrow_back" />
                        <Ripple />
                    </div>

                    <div className="chat-info">
                        <div className="photo">
                            <Avatar user={current.user} withOnline micro />
                        </div>

                        <div className="info" title="Open profile" onClick={handleProfileOpen}>
                            <div className="title">
                                {current.user.fullname}
                                {current.user.verify && <Icon icon="verified" className="verify" />}
                            </div>

                            <div className={createClassName("subtitle", current.user.online && "positive")}>
                                {renderStatus()}
                            </div>
                        </div>
                    </div>

                    <div className="chat-tools">
                        <div className="tool ripple">
                            <Icon icon="search" />
                        </div>

                        <div className="tool ripple">
                            <Icon icon="more_vert" />
                            
                            <ContextMenu>
                                {!context.isRightColumnActive && (
                                    <MenuItem icon="account_circle" onClick={handleProfileOpen}>{lang("Middle.HeaderContextOpenProfile")}</MenuItem>
                                )}
                                <MenuItem 
                                    icon={ComposerState.isSelectionMode ? "cancel" : "check_circle"} 
                                    onClick={handleToggleSelectionMode}
                                >
                                    {ComposerState.isSelectionMode 
                                        ? lang("Middle.HeaderContextDeselectMessages")
                                        : lang("Middle.HeaderContextSelectMessages")
                                    }
                                </MenuItem>
                                <MenuItem icon="volume_off" negative>{lang("Middle.HeaderContextMute")}</MenuItem>
                                <MenuItem icon="delete" negative>{lang("Middle.HeaderContextDelDialog")}</MenuItem>
                            </ContextMenu>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MiddleHeader;