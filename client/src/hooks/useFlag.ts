import { useState } from "react";

type HookValue = [
    boolean,
    () => void,
    () => void
]

const useFlag = (initial: boolean): HookValue => {
    const [ state, setState ] = useState<boolean>(initial);

    const open = () => setState(prev => true);
    const close = () => setState(prev => false);

    return [ state, open, close ];
}

export default useFlag;