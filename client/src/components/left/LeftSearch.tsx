import React, { 
    useRef, 
    useState, 
    useEffect,
    useContext
} from "react";

import useLang from "../../hooks/useLang";
import Context from "../../utils/context";
import createClassName from "../../utils/createClassName";

import Icon from "../ui/Icon";
import Loader from "../ui/Loader";
import Ripple from "../ui/Ripple";

import "./LeftSearch.scss";

interface InputState {
    value: string;
    placeholder: string;
    canClear: boolean;
}

const LeftSearch: React.FC = function() {
    const lang = useLang();

    const inputRef = useRef<HTMLInputElement>(null);
    const { onSearch, searchState } = useContext(Context);
    const [ input, setInput ] = useState<InputState>({
        value: "",
        placeholder: lang("Left.SearchInputPlaceholder"),
        canClear: false
    });

    const handleInput = function(e: React.KeyboardEvent<HTMLInputElement>) {
        var value = e.currentTarget.value;
        setInput({
            ...input,
            value,
            canClear: value.length > 0
        });

        return onSearch(value);
    }
    const handleKeyDown = function(e: React.KeyboardEvent<HTMLInputElement>) {
        const value = e.currentTarget.value;
        if (e.key !== "Enter" || searchState.loading || value.length < 1) return;
        if (searchState.active && value === searchState.query) return;

        return onSearch(value);
    }
    const handleClear = function() {
        if (searchState.loading) return false;
        setInput({
            ...input,
            value: "",
            canClear: false
        });
        
        return onSearch("");
    }

    useEffect(() => {
        if (!searchState.active) setInput({ ...input, value: "" });
    }, [searchState.active]);

    return (
        <div className="LeftSearch" title="Search for global scope">
            <label className="LeftSearchInput" htmlFor="global-search-input">
                <input 
                    id="global-search-input"
                    tabIndex={2}
                    value={input.value} 
                    type="text"
                    ref={inputRef}
                    placeholder={input.placeholder}
                    onKeyDown={handleKeyDown}
                    onInput={handleInput}
                    autoComplete="off" 
                />

                <Icon icon="search" className="search" />

                <i className={createClassName("clear ripple", input.canClear && "active" )} onClick={handleClear} title="Clear search">
                    {searchState.loading && <Loader />}
                    {!searchState.loading && searchState.active && <Icon icon="close" />}
                    {!searchState.loading && <Ripple />}
                </i>
            </label>
        </div>
    );
}

export default LeftSearch;