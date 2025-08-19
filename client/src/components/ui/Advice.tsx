import React from "react";
import createClassName from "../../utils/createClassName";

import "./Advice.scss";

export interface OwnProps {
    text: string;
    header?: string;
    icon?: string;
}

const Advice: React.FC<OwnProps> = ({ text, header, icon }) => {
    return (
        <div className="Advice">
            <div className="AdviceContent">
                <div className="icon">
                    <i className={createClassName("uil", icon || "uil-exclamation-triangle")} />
                </div>
                <div className="body">
                    <h4>{header && header + ":"}</h4>
                    <span>{text}</span>
                </div>
            </div>
        </div>
    );
}

export default Advice;