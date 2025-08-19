import React, { useEffect, useState } from "react";
import { ApiUser } from "../../../../api/types";
import { selectSelf } from "../../../../modules/selectors/users";
import createClassName from "../../../../utils/createClassName";

import Loader from "../../../ui/Loader";
import ProfileMeta from "../../../right/ProfileMeta";

type ComponentCtate = {
    isLoading: boolean;
    user: ApiUser | null;
}

const SettingsHeader: React.FC = function() {
    const [ state, setState ] = useState<ComponentCtate>({
        isLoading: true,
        user: null
    });
    
    useEffect(() => {
        selectSelf().then(user => setState({
            ...state,
            user,
            isLoading: false
        }))
    }, []);

    return (
        <div className={createClassName("SettingsHeader", state.isLoading && "loading")}>
            {state.isLoading && <Loader />}
            {!state.isLoading && state.user && <ProfileMeta user={state.user} />}
        </div>
    );
}

export default SettingsHeader;