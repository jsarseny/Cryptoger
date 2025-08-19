export function debounce(
    fn: (...args: any[]) => any,
    ms: number,
    shouldRunFirst: boolean = true,
    shouldRunLast: boolean = true,
) {
    let waitingTimeout: number | undefined;
  
    return (...args: any) => {
        if (waitingTimeout) {
            clearTimeout(waitingTimeout);
            waitingTimeout = undefined;
        } else if (shouldRunFirst) {
            // @ts-ignore
            fn(...args);
        }
  
        waitingTimeout = self.setTimeout(() => {
            if (shouldRunLast) {
                // @ts-ignore
                fn(...args);
            }
  
            waitingTimeout = undefined;
        }, ms);
    };
}

let fastRafCallbacks: Function[] | undefined;
let fastRafPrimaryCallbacks: Function[] | undefined;

export function fastRaf(callback: () => void, isPrimary = false) {
    if (!fastRafCallbacks) {
        fastRafCallbacks = isPrimary ? [] : [callback];
        fastRafPrimaryCallbacks = isPrimary ? [callback] : [];
  
        requestAnimationFrame(() => {
            const currentCallbacks = fastRafCallbacks!;
            const currentPrimaryCallbacks = fastRafPrimaryCallbacks!;

            fastRafCallbacks = undefined;
            fastRafPrimaryCallbacks = undefined;
            currentPrimaryCallbacks.forEach((cb) => cb());
            currentCallbacks.forEach((cb) => cb());
        });
    } else if (isPrimary) {
        fastRafPrimaryCallbacks!.push(callback);
    } else {
        fastRafCallbacks.push(callback);
    }
}