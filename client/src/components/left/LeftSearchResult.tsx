import React, { 
    useRef,
    useState, 
    Fragment,
    useEffect, 
    useContext
} from "react";

import { 
    ApiUser,
    ApiDialog, 
    ApiMessage
} from "../../api/types";

import Context from "../../utils/context";
import useLang, { useLangPlural } from "../../hooks/useLang";
import numeral from "../../utils/numeral";
import createClassName from "../../utils/createClassName";

import { searchUsers } from "../../modules/common/users";
import { searchDialogs } from "../../modules/common/dialogs";
import { searchMessages } from "../../modules/common/messages";

import Loader from "../ui/Loader";
import TabList from "../ui/TabList";
import Highlight from "../ui/Highlight";
import UserWidget from "../common/UserWidget";
import DialogWidget from "../common/DialogWidget";
import NothingFound from "../common/NothingFound";
import { ShortTab } from "../ui/Tab";

import "./LeftSearchResult.scss";

type OwnProps = {
    onUserSelect: (userId: ApiUser["id"]) => void;
    onDialogSelect: (dialogId: ApiDialog["id"]) => void;
    onMessageSelect: (message: ApiMessage) => void;
}

type NavigationTab<T> = ShortTab & {
    loading: boolean;
    results: T[]
} 

interface ComponentState {
    tabs: {
        users: NavigationTab<ApiUser>;
        dialogs: NavigationTab<ApiDialog>;
        messages: NavigationTab<ApiDialog>;
    }
    activeId: number;  
}

// Time of inactivity before start search processing
const TYPING_TIMEOUT = 500;
const MAX_SEARCH_QUERY_LENGTH = 128;

const INITIAL_STATE = (langFn: (id: string) => string): ComponentState => {
    return {
        activeId: 0,
        tabs: {
            users: {
                title: langFn(`Left.SearchResultTypeUsers`),
                loading: false,
                results: []
            }, 
            dialogs: {
                title: langFn(`Left.SearchResultTypeDialogs`),
                loading: false,
                results: []
            },
            messages: {
                title: langFn(`Left.SearchResultTypeMessages`),
                loading: false,
                results: []
            }
        }
    }
}

const LeftSearchResult: React.FC<OwnProps> = ({ onUserSelect, onDialogSelect, onMessageSelect }) =>{
    const lang = useLang();
    const pluralLang = useLangPlural();

    const timeoutRef = useRef<any>(null);
    const { searchState, setSearchState } = useContext(Context);
    const [ state, setState ] = useState<ComponentState>(INITIAL_STATE(lang));

    const onClose = (fn: Function) => {
        setSearchState({
            ...searchState,
            loading: false,
            active: false,
            query: ""
        });

        return fn();
    }

    const restoreResults = (loadingStatus: boolean) => {
        setState(prev => {
            let tabs = prev.tabs;

            Object.keys(tabs).forEach(key => {
                // @ts-ignore
                tabs[key] = {       // @ts-ignore
                    ...tabs[key], 
                    loading: loadingStatus,
                    results: [] 
                }
            });

            return {
                ...prev,
                tabs
            }
        });
    }

    useEffect(() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        restoreResults(true);

        var query: string = searchState.query.trim().substring(0, MAX_SEARCH_QUERY_LENGTH);

        if (!query.length) return;

        const usedStores: string[] = [];
        const pushResult = (store: keyof ComponentState["tabs"], results: any[]) => {
            usedStores.push(store);

            setState(prev => ({
                ...prev,
                tabs: {
                    ...prev.tabs,
                    [store]: {
                        ...prev.tabs[store],
                        results,
                        loading: false
                    }
                }
            }));

            if (usedStores.length === Object.keys(state.tabs).length) {
                return setSearchState({
                    ...searchState,
                    loading: false
                });
            }
        }

        timeoutRef.current = setTimeout(async () => {
            searchUsers(query, 25, 0).then(response => {
                var highlight: "username" | "fullname" = query.startsWith("@") ? "username" : "fullname";

                return pushResult(
                    "users",
                    response.map(user => ({
                        ...user,
                        [ highlight ]: <Highlight text={user[highlight]} highlight={query} />
                    }))
                );
            });
        }, TYPING_TIMEOUT);

        searchDialogs(query, 25, 0).then(response => {
            var highlight: "username" | "fullname" = query.startsWith("@") ? "username" : "fullname";
            return pushResult(
                "dialogs", 
                response.map(dialog => ({
                    ...dialog,
                    profile: {
                        ...dialog.profile,
                        [ highlight ]: <Highlight text={dialog.profile[highlight]} highlight={query} />
                    }
                }))
            );
        });

        searchMessages(query, true, 25, 0).then(response => {
            pushResult("messages", response);
        });
    }, [ searchState.query ]);

    const handleSwitch = (id: number) => {
        if (state.activeId === id) return false;

        return setState(prev => ({
            ...prev,
            activeId: id
        }));
    }

    const isOpen = searchState.active;

    if (!isOpen) return <></>

    const renderList = (screenName: "users" | "dialogs" | "messages") => {
        if (state.tabs[screenName].loading) return <Loader subtitle="Searching..." />

        if (!state.tabs[screenName].results.length) return (
            <NothingFound
                icon="search"
                text={lang("Left.SearchResultNotFound")}
                description={lang("Left.SearchResultNotFoundSubtitle")}
            />
        );

        const resultPlural = pluralLang("Misc.Result");
        const { dialogs, users, messages } = state.tabs;

        switch (screenName) {
            case "users":
                return (
                    <Fragment>
                        <span className="title">{numeral(users.results.length, resultPlural)}:</span>
                        {users.results.map((user, i) => (
                            <UserWidget 
                                user={user} 
                                onClick={() => onClose(onUserSelect.bind(null, user.id))}
                                key={i} 
                            />
                        ))}
                    </Fragment>
                );
                break;
            case "dialogs":
                return (
                    <Fragment>
                        <span className="title">{numeral(dialogs.results.length, resultPlural)}:</span>
                        {dialogs.results.map((dialog, i) => (
                            <DialogWidget 
                                dialog={dialog}
                                active={false}
                                isFocused={false}
                                onContext={() => void 0}
                                onClick={() => onClose(onDialogSelect.bind(null, dialog.id))}
                                key={i} 
                            />
                        ))}
                    </Fragment>
                );
                break;
            case "messages":
                return (
                    <Fragment>
                        <span className="title">{numeral(messages.results.length, resultPlural)}:</span>
                        {messages.results.map((dialog, i) => (
                            <DialogWidget 
                                dialog={dialog}
                                customMessage={dialog.forward_message}
                                active={false}
                                isFocused={false}
                                onContext={() => void 0}
                                onClick={() => void 0}
                                key={i} 
                            />
                        ))}
                    </Fragment>
                );
                break;
            default: return <div />
        }
    }

    return (
        <div className={createClassName("LeftSearchResult", "opacity-transition", searchState.active && "open")}>
            <nav className="navigation">
                <TabList
                    tabs={Object.values(state.tabs).map(t => t)}
                    activeId={state.activeId}
                    onSwitchTab={handleSwitch}
                    indicator="default"
                />
            </nav>
            <div className="screens">
                <div className="search-screen custom-scroll" style={{ marginLeft: -state.activeId * 100 + "%" }}>
                    {searchState.active && renderList("users")}
                </div>
                <div className="search-screen custom-scroll">
                    {searchState.active && renderList("dialogs")}
                </div>
                <div className="search-screen custom-scroll">
                   {searchState.active && renderList("messages")}
                </div>
            </div>
        </div>
    );
}

export default LeftSearchResult;