import { useLayoutEffect } from "react";
import usePrevious from "./usePrevious";

export default <T extends any[], PT = T>(cb: (args: PT) => void, dependencies: T) => {
    const prevDeps = usePrevious<T>(dependencies);
    
    return useLayoutEffect(() => {
        // @ts-ignore
        return cb(prevDeps || []);
    }, dependencies);
};