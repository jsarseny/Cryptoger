import React from "react";

import useLang from "../../hooks/useLang";
import { ApiDialog } from "../../api/types";

import "./ActivityStatus.scss";
import { upperFirst } from "../../utils/date";

type OwnProps = {
    type: ApiDialog["activity"];
}

const ActivityStatus: React.FC<OwnProps> = ({ type }) => {
    const lang = useLang();

    var text = type ? lang(`Misc.Activity${upperFirst(type)}`) : "";

    return (
        <div className="ActivityStatus">
            {text}
        </div>
    );
}

export default ActivityStatus;