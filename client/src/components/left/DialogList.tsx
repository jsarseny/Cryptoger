import React, {  
    Fragment,
    useState,
    useEffect,
    useContext
} from "react";

import {  
    ApiUser,
    ApiDialog, 
    ApiIDBDialog
} from "../../api/types";

import Context from "../../utils/context";
import useLang from "../../hooks/useLang";
import keyboardListeners from "../../utils/keyboardListeners";
import ApiIndexedDB, { useReadonly } from "../../api/lib/idb";

import { selectUser } from "../../modules/selectors/users";
import { createDialog } from "../../modules/common/dialogs";
import { scrollRightColumnTop } from "../main/RightColumn";
import { scrollIntoLastMessage } from "../middle/MessagesList";
import { MainContextDestructor } from "../main/helpers/mainContext";
import { selectExtendedDialogs } from "../../modules/selectors/dialogs";

import Badge from "../common/Badge";
import Loader from "../ui/Loader";
import TabList from "../ui/TabList";
import NothingFound from "../common/NothingFound";
import DialogWidget from "../common/DialogWidget";
import LeftSearchResult from "./LeftSearchResult";

import "./DialogList.scss";

interface ComponentState {
    dialogs: ApiIDBDialog[];
    loading: boolean;
}

type OwnProps = {
    onSwitch: (dialog: ApiDialog) => void;
    activeId: number | null;
}

const DialogList: React.FC<OwnProps> = ({ activeId, onSwitch }) => {
    const { context, setContext }: MainContextDestructor = useContext(Context);
    const { contextedDialog, setContextedDialog } = useContext(Context);

    const [ listState, setListState ] = useState<ComponentState>({
        dialogs: [],
        loading: true,
    });

    const lang = useLang();

    const scrollAllToStart = () => {
        scrollRightColumnTop();
        scrollIntoLastMessage();
    }

    const update = () => {
        const store = useReadonly("dialogs");
        if (!store) return setListState({ ...listState, loading: false });

        store.getAll().then(async (dialogs: ApiIDBDialog[]) => {
            const extendedDialogs = await selectExtendedDialogs(dialogs);

            setContext(prev => ({
                ...prev,
                current: {
                    ...prev.current,
                    dialogs: extendedDialogs
                }
            }));
            
            setListState(prev => ({ ...prev, loading: false }));
        });
    }

    useEffect(() => {
        (async () => {
            if (!context.current.user && context.dialogId) {
                const user = await selectUser(context.dialogId);

                if (user && user.id) {
                    setContext(prev => ({
                        ...prev,
                        current: {
                            ...prev.current,
                            user
                        }
                    }));
                    
                    setListState(prev => ({ ...prev, activeId: user.id }));
                }
            }
    
            ApiIndexedDB.onStoreChange("dialogs", update);
            ApiIndexedDB.onStoreChange("messages", update);
    
            return update();
        })();
    }, []);

    useEffect(() => {
        const dialogs = context.current.dialogs;
        const currentIndex = dialogs.findIndex(dialog => dialog.id === activeId);
        if (currentIndex < 0) return;

        const previousDialog = dialogs[currentIndex + 1];
        const forwardDialog = dialogs[currentIndex - 1];

        const handleKeyDown = (e: KeyboardEvent, dialog: ApiDialog) => {
            console.log(e, dialog);
            if (!dialog || (!e.ctrlKey && !e.metaKey)) return;

            handleDialog(dialog)
        }

        keyboardListeners({
            onLeft: e => handleKeyDown(e, forwardDialog),
            onRight: e => handleKeyDown(e, previousDialog),
        });
    }, [activeId]);

    const handleDialog = (dialog: ApiDialog) => {
        onSwitch(dialog);

        if (dialog.id == activeId) scrollAllToStart();
    }

    const handleDialogId = (dialogId: ApiDialog["id"]) => {
        var currentDialog = context.current.dialogs.filter(dialog => dialog.id === dialogId)[0];
        if (!currentDialog) return;

        handleDialog(currentDialog);
    }
    
    const handleUserId = async (userId: ApiUser["id"]) => {
        const IDBDialog = await createDialog(userId);

        if (!IDBDialog) return;

        const extended = await selectExtendedDialogs([ IDBDialog ]);

        onSwitch(extended[0]);
    }

    const renderDialogs = () => {
        const focusInput = () => document.getElementById("global-search-input")?.focus();
        const dialogs = context.current.dialogs;

        if (listState.loading) return <Loader />
        if (!listState.loading && dialogs.length > 0) return dialogs.map((item, i) => {
            const isActive = context.isDialogActive && activeId === item.id;
            const isFocused = contextedDialog.dialog && contextedDialog.dialog.id === item.id;

            return <DialogWidget 
                key={i}
                dialog={item} 
                active={isActive}
                onClick={() => handleDialog(item)}
                isFocused={isFocused}
                onContext={(e, dialog) => setContextedDialog({
                    dialog,
                    triggerX: e.clientX,
                    triggerY: e.clientY
                })}
            />
        });

        const desc = lang("Left.NoDialogsDescription1").split("%s");
        const fullDescription = <>
            {desc[0]}<a onClick={focusInput}>{lang("Left.NoDialogsDescription2")}</a>{desc[1]}
        </>

        return <NothingFound 
            icon="chat"
            text={lang("Left.NoDialogsTitle")}
            description={fullDescription}
        />
    }

    return (
        <div className="DialogList">
            <LeftSearchResult 
                onUserSelect={handleUserId}
                onDialogSelect={handleDialogId}
                onMessageSelect={message => void 0}
            />

            <TabList 
                tabs={[
                    {
                        title: "All Chats",
                        badge: "20",
                        muted: true
                    }
                ]}
                activeId={0}
                onSwitchTab={() => void 0}
            />

            <div className="dialog-list-slider">
                {renderDialogs()}
            </div>
        </div>
    );
}

export default DialogList;