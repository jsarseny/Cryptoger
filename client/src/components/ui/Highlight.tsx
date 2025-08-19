import React from "react"
import createClassName from "../../utils/createClassName";

import "./Highlight.scss";

type OwnProps = {
    text: string;
    highlight: string;
    className?: string;
}

const Highlight: React.FC<OwnProps> = function({ text, highlight, className }) {
    if (!highlight.trim()) return <span className="Highlight">{text}</span>;

    const regex = new RegExp(`(${highlight})`, "gi");
    const parts = text.split(regex);
    
    return (
        <span className={createClassName("Highlight", className)}>
            {parts.filter(part => part).map((part, i) => (
               regex.test(part) 
               ? <span key={i} className="highlight">{part}</span> 
               : <span key={i}>{part}</span>
            ))}
        </span>
    )
}

export default Highlight;