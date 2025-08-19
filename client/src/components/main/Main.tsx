import React, { 
    useState,
    useEffect,
    useCallback
} from "react";

import StoredMainContext, { 
    MainContext, 
    MainContextDestructor 
} from "./helpers/mainContext";

import Context from "../../utils/context";
import ApiLongpoll from "../../api/lib/longpoll";
import useHistoryBack from "../../hooks/useHistory";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";

import { ApiDialog } from "../../api/types";
import { debounce } from "../../utils/schedulers";

import LeftColumn from "./LeftColumn";
import RightColumn from "./RightColumn";
import MediaViewer from "../common/MediaViewer";
import MiddleColumn from "./MiddleColumn";

import "./Main.scss";
import "../../assets/favicon.ico";
import "../../assets/notification.mp3";
import "../../../public/site.webmanifest.json";

var activityTimeout: NodeJS.Timeout;

const Main: React.FC = () => {
    const [ context, setContext ] = useState<MainContext>(StoredMainContext);

    useEffect(() => {
        localStorage.setItem("context", JSON.stringify({ 
            ...context, 
            current: null 
        }));
    }, [ context ]);

    const scheduleClearDialogId = debounce(() => {
        setContext(prev => ({ ...prev, dialogId: 0 }));
    }, 250, false);

    const setActivityStatus = (dialogId: number, type: ApiDialog["activity"]) => {
        setContext(prev => {
            var dialogs = prev.current.dialogs;
            dialogs = dialogs.map(dialog => {
                if (dialog.id === dialogId) dialog.activity = type;

                return dialog;
            });

            return {
                ...prev,
                current: {
                    ...prev.current,
                    dialogs
                }
            };
        });
    }

    const handleCloseDialog = () => {
        scheduleClearDialogId();
        setContext(prev => ({
            ...prev,
            isDialogActive: false,
        }));
    }

    const handleCloseRightColumn = () => setContext(prev => ({
        ...prev,
        isRightColumnActive: false
    }));

    const handleMessageNotify = useCallback((dialogId: number) => {
        setContext(prev => {
            var currentDialog = prev.current.dialogs.find(dialog => dialog.id === dialogId);

            if (!currentDialog || currentDialog.notifications) {
                let sound = new Audio();

                sound.src = "./notification.mp3";
                sound.play();
            }

            return prev;
        });

    }, [context, context.current.dialogs]);

    useEffect(() => context.isDialogActive ? keyboardListeners({
        onEsc: handleCloseDialog
    }) : undefined, [ context.isDialogActive ]);

    useEffect(() => context.isRightColumnActive ? keyboardListeners({
        onEsc: () => debounce(handleCloseRightColumn, 200, false)()
    }) : undefined, [ context.isRightColumnActive ]);

    useEffect(() => {
        if (!context.dialogId || !context.isDialogActive) {
            handleCloseRightColumn();
        }
    }, [context.dialogId, context.isDialogActive]);

    useHistoryBack({
        isActive: context.isRightColumnActive,
        onBack: handleCloseRightColumn
    });

    useHistoryBack({
        isActive: context.isDialogActive,
        onBack: handleCloseDialog
    });

    // custom API event handler
    useEffect(() => {
        ApiLongpoll.onEvent("messages.setActivity", event => {
            const { from, type }: {
                from: number;
                type: ApiDialog["activity"];
            } = event.event;
            
            setActivityStatus(from, type);

            clearTimeout(activityTimeout);

            activityTimeout = setTimeout(() => {
                setActivityStatus(from, null);
            }, 6000);
        });

        ApiLongpoll.onEvent("messages.send", event => {
            const from: number = event.event.from;

            handleMessageNotify(from);
        });

        ApiLongpoll.onEvent("messages.deleteDialog", event => {
            const from: number = event.event.from;
            
            if (context.dialogId == from) handleCloseDialog();
        });
    }, []);

    const provideContext: MainContextDestructor = { context, setContext }
    const fullClassName = createClassName(
        "Main", 
        context.isDialogActive && "activeDialog",
        context.isRightColumnActive && "activeRightColumn"
    );

    return (
        <Context.Provider value={provideContext}>
            <div className={fullClassName}>
                <LeftColumn />
                <MiddleColumn />
                <RightColumn />
                <MediaViewer />
            </div>
        </Context.Provider>
    );
}

export default Main;