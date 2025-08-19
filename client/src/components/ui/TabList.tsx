import React, { 
    useRef,  
    useState,
    useLayoutEffect
} from "react";

import createClassName from "../../utils/createClassName";

import Tab, { ShortTab } from "./Tab";

import "./TabList.scss";

type OwnProps = {
    tabs: ShortTab[];
    activeId: number;
    onSwitchTab: (tabId: number) => void;
    indicator?: "default" | "bubble";
}

type AnimatePos = {
    [ key: string ]: string | number;
}

const TabList: React.FC<OwnProps> = function({
    tabs,
    activeId,
    onSwitchTab,
    indicator = "default"
}) {
    const containerRef = useRef<HTMLDivElement>(null);

    const [ activeTab, setActiveTab ] = useState<number>(activeId || 0);
    const [ animatePos, setAnimatePos ] = useState<AnimatePos>({
        left: 0,
        width: 0
    });

    const handleTabClick = function(selfTab: HTMLElement, index: number) {
        const containerRect = containerRef.current!.getBoundingClientRect();
        const activeTabTextRect = selfTab.querySelector("div.preview")!.getBoundingClientRect();
        
        var [ left, width ]: number[] = [ 
            activeTabTextRect.left - containerRect.left,
            activeTabTextRect.width
        ];

        if ("bubble" === indicator) [ left, width ] = [ left -= 12, width += 24 ];

        setAnimatePos({
            left: left + "px",
            width: width + "px"
        });

        setActiveTab(index);
        return onSwitchTab(index);
    }

    useLayoutEffect(function() {
        const activeTabReal = containerRef.current!.querySelectorAll(".Tab")[activeTab] as HTMLDivElement;
        
        handleTabClick(activeTabReal, activeTab);
    }, [ containerRef ]);

    return (
        <div className="TabList" ref={containerRef}>
            {tabs.map((tab, i) => {
                return <Tab
                    key={i}
                    {...tab}
                    active={activeTab === i}
                    onClick={selfTab => handleTabClick(selfTab, i)}
                />
            })}
            
            <i className={createClassName("indicator", indicator)} style={animatePos}></i>
        </div>
    );
}

export default TabList;