import React, { 
    useRef,
    useState, 
    useEffect, 
    useContext,
    useCallback
} from "react";

import Screens, { 
    ScreenProps, 
    ScreenSchemeProps 
} from "../left/Screens";

import Context from "../../utils/context";
import useLang from "../../hooks/useLang";
import useHistoryBack from "../../hooks/useHistory";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";

import { IS_DEBUG } from "../../App";
import { debounce } from "../../utils/schedulers";
import { ApiDialog } from "../../api/types";
import { DebugButton } from "../debug";
import { deleteDialog } from "../../modules/common/dialogs";
import { ScreensByName } from "../left/helpers/screensProps";
import { MainContextDestructor } from "./helpers/mainContext";

import LeftHeader from "../left/LeftHeader";
import DialogList from "../left/DialogList";
import ContextMenu, { MenuItem } from "../ui/ContextMenu";
import { DeleteDialogModal } from "../common/modal";

import "./LeftColumn.scss";

type SearchState = {
    active: boolean;
    loading: boolean;
    query: string;
}

type LeftPortal = {
    dialog: ApiDialog | null;
    triggerX: number;
    triggerY: number;
}

type LeftModals = {
    deleteDialog: {
        open: boolean;
        dialog: null | ApiDialog;
    }
}

const LeftColumn: React.FC = () => {
    const portalRef = useRef<HTMLDivElement>(null);
    const { context, setContext }: MainContextDestructor = useContext(Context);

    const [ Modals, setModals ] = useState<LeftModals>({
        deleteDialog: {
            open: false,
            dialog: null
        }
    });

    const [ contextedDialog, setContextedDialog ] = useState<LeftPortal>({
        dialog: null,
        triggerX: 0,
        triggerY: 0
    }); 

    const [ screens, setScreens ] = useState<ScreenSchemeProps[]>([]);
    const [ searchState, setSearchState ] = useState<SearchState>({
        active: false,
        loading: false,
        query: ""
    });

    const lang = useLang();

    const stopEvent = (e: React.SyntheticEvent) => {
        e.stopPropagation();
        e.preventDefault();
    }

    const setSpecificModal = (
        name: keyof LeftModals, 
        value: any
    ) => {
        setModals(prev => ({
            ...prev,
            [name]: value
        }));
    }

    const handleSearch = function(value: string): void {
        setSearchState({
            active: value.length > 0,
            loading: value.length > 0,
            query: value
        });
    }

    const handleDialogSwitch = (dialog: ApiDialog) => {
        setContext(prev => ({
            ...prev,
            isDialogActive: true,
            dialogId: dialog.id,
            current: {
                ...prev.current,
                user: dialog.profile
            }
        }));
    }

    const buildScreen = function(screen: ScreenProps) {
        setScreens(prev => {
            return [...prev, {
                screen,
                deleted: false,
            }];
        });
    }

    const handleDebugOpen = () => buildScreen(ScreensByName.Debug);

    const handleScreenClose = useCallback((screenId: number, curState?: ScreenSchemeProps[]) => {
        let current = curState || screens;

        const currentScreens = current;
        currentScreens[screenId].deleted = true;
        setScreens([ ...currentScreens ]);

        return window.setTimeout(() => {
            return setScreens(prev => {
                const filtered = prev.filter((item, curId) => curId !== screenId);
    
                return filtered;
            });
        }, 300);
    }, [screens]);

    const handleCloseContextMenu = debounce(() => {
        setContextedDialog(prev => ({
            ...prev,
            dialog: null
        }));
    }, 200, false);

    const handleDeleteDialog = async (dialog: ApiDialog, isLocal: boolean) => {
        const call = await deleteDialog(dialog.id, isLocal);

        if (context.dialogId == dialog.id) {
            setContext(prev => ({
                ...prev,
                dialogId: 0
            }));
        }

        setSpecificModal("deleteDialog", {
            open: false,
            dialog: null
        });
    }

    useEffect(() => searchState.active ? keyboardListeners({
        onEsc: () => setSearchState({ active: false, query: "", loading: false })
    }) : undefined, [ searchState.active ]);

    useHistoryBack({
        isActive: searchState.active,
        onBack: () => setSearchState({ active: false, query: "", loading: false })
    });

    useHistoryBack({
        isActive: !!screens.length,
        onBack: () => setScreens(prev => {
            handleScreenClose(prev.length - 1, prev);

            return prev;
        })
    });

    const renderContextedDialogs = () => {
        const dialog = contextedDialog.dialog;

        return (
            <ContextMenu
                open={true}
                target={1}
                container={portalRef.current!}
                originX={contextedDialog.triggerX}
                originY={contextedDialog.triggerY}
                onClose={handleCloseContextMenu}
            >
                <MenuItem children={lang("Left.DialogContextAddFolder")} icon="folder_copy" />
                <MenuItem children={lang("Left.DialogContextMarkRead")} icon="mark_chat_read" />       
                <MenuItem children={lang("Left.DialogContextPin")} icon="keep" />
                <MenuItem children={lang("Left.DialogContextMute")} icon="volume_off" negative />
                <MenuItem 
                    children={lang("Left.DialogContextDelete")} 
                    icon="delete" 
                    onClick={() => setSpecificModal("deleteDialog", { open: true, dialog })} 
                    negative 
                />
            </ContextMenu>
        );
    }

    return (
        <Context.Provider value={{
            context,
            setContext,
            onSearch: handleSearch,
            searchState,
            setSearchState,
            buildScreen,
            contextedDialog,
            setContextedDialog
        }}>
            <div className="LeftColumn">
                <div 
                    ref={portalRef}
                    onContextMenu={stopEvent}
                    className={createClassName("left-portals", !!contextedDialog.dialog && "open")}
                >
                    {contextedDialog.dialog && renderContextedDialogs()}
                </div>

                <div className={createClassName(
                    "LeftColumnMain", 
                    screens[0] && !screens[0].deleted && "inactive"
                )}>
                    <LeftHeader />
                    <DialogList onSwitch={handleDialogSwitch} activeId={context.dialogId} />
                    
                    {IS_DEBUG && <DebugButton onOpen={handleDebugOpen} />}
                </div>
                
                <Screens 
                    scheme={screens}
                    onClose={handleScreenClose}
                />
            </div>

            {Modals.deleteDialog.open && (
                <DeleteDialogModal 
                    dialog={Modals.deleteDialog.dialog!}
                    onClose={() => setSpecificModal("deleteDialog", { open: false, dialog: null })}
                    onLocalDelete={dialog => handleDeleteDialog(dialog, true)}
                    onGlobalDelete={dialog => handleDeleteDialog(dialog, false)}
                />
            )}
        </Context.Provider>
    );
}

export default LeftColumn;