import React, { 
    useState,
    useEffect
} from "react";

import API from "./api";
import { loadLang } from "./hooks/useLang";

import Auth from "./components/auth/Auth";
import Main from "./components/main/Main";
import Loader from "./components/ui/Loader";

interface AppState {
    isAuth: boolean;
    isTabError: boolean;
    isLoading: boolean;
    isLangLoaded: boolean;
};

export const IS_DEBUG = false;

const onreloadapp: Function[] = [];
export const reloadApp = () => {
    onreloadapp.forEach(item => item());
}

const App: React.FC = function() {
    const [ appState, setAppState ] = useState<AppState>({
        isAuth: false,
        isTabError: false,
        isLoading: true,
        isLangLoaded: false
    });

    const handleAuth = () => {
        if (API.working) return;

        API.start({
            mode: "ModeDefault"
        }).then(response => {
            setAppState(prev => ({
                ...prev,
                isAuth: !(response.error && response.error.error_msg === "AuthError"),
                isLoading: false
            }));
        });
    };

    const handleLangLoad = async () => {
        const langModule = await loadLang();

        setAppState(prev => ({
            ...prev,
            isLangLoaded: true
        }));
    }

    useEffect(() => {
        handleLangLoad();

        API.addListener("authError", handleAuth);
        API.addListener("idbError", console.warn);

        onreloadapp.push(() => {
            setAppState(prev => ({
                ...prev,
                isLangLoaded: false
            }));

            handleLangLoad();
        });

        return handleAuth();
    }, []);

    const loadingShortcuts = [
        "Looking for Mars weather forecast...",
        "Setting up the spaceship..."
    ];

    const getLoadingShortcut = () => loadingShortcuts[Math.round(Math.random() * loadingShortcuts.length)] || "Initialization...";

    const isLoading = appState.isLoading || !appState.isLangLoaded;

    const renderNode = ()=> {
        if (isLoading) return <Loader subtitle={getLoadingShortcut()} />;
        if (!appState.isAuth) return <Auth onAuth={handleAuth} />;
        
        return <Main />;
    };

    return renderNode()
};

export default App;
