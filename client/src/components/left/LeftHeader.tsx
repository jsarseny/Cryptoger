import React, { 
    useState,
    useEffect, 
    useContext
} from "react";

import Context from "../../utils/context";
import ApiLongpoll from "../../api/lib/longpoll";
import keyboardListeners from "../../utils/keyboardListeners";

import Menu from "./Menu";
import LeftSearch from "./LeftSearch";

import "./LeftHeader.scss";

interface HeaderState {
    isMenuActive: boolean;
}

const Header: React.FC = function() {
    const { searchState } = useContext(Context);
    const [ headerState, setHeaderState ] = useState<HeaderState>({
        isMenuActive: false
    });

    const handleSpinnerTrigger = () => {
        setHeaderState({
            ...headerState,
            isMenuActive: !headerState.isMenuActive
        });
    }

    useEffect(() => headerState.isMenuActive && !searchState.active ? keyboardListeners({
        onEsc: handleSpinnerTrigger
    }) : undefined, [
        searchState.active
    ]);

    const isConnected = ApiLongpoll.status === 200 && navigator.onLine;

    return (
        <div className="LeftHeader">
            <div className="header">
                {isConnected && <h2>Cryptoger</h2>}
                {!isConnected && <h2>Connecting...</h2>}
            </div>

            <div className="LeftMenuAndSearch header">
                <Menu active={headerState.isMenuActive} onClick={handleSpinnerTrigger} />
                <LeftSearch />
            </div>
        </div>
    );
}

export default Header;