import useOnChange from "./useOnChange";
import { useEffect, useRef } from "react";
import { fastRaf } from "../utils/schedulers";

export const LOCATION_HASH = window.location.hash;
const PATH_BASE = `${window.location.pathname}${window.location.search}`;

type HistoryRecord = {
    index: number;
    shouldBeReplaced?: boolean;
    markReplaced?: VoidFunction;
    onBack?: VoidFunction;
    isClosed?: boolean;
};

type HistoryOperationGo = {
    type: "go";
    delta: number;
};

type HistoryOperationState = {
    type: "pushState" | "replaceState";
    data: any;
    hash?: string;
};

type HistoryOperation = HistoryOperationGo | HistoryOperationState;

const historyUniqueSessionId = Number(new Date());
let historyState: HistoryRecord[];
let historyCursor: number;
let isAlteringHistory = false;
let deferredHistoryOperations: HistoryOperation[] = [];
let deferredPopstateOperations: HistoryOperationState[] = [];
let isSafariGestureAnimation = false;

const applyDeferredHistoryOperations = () => {
    const goOperations = deferredHistoryOperations.filter((op) => op.type === "go") as HistoryOperationGo[];
    const stateOperations = deferredHistoryOperations.filter((op) => op.type !== "go") as HistoryOperationState[];
    const goCount = goOperations.reduce((acc, op) => acc + op.delta, 0);

    deferredHistoryOperations = [];

    if (goCount) {
        window.history.go(goCount);

        if (stateOperations.length) {
            deferredPopstateOperations.push(...stateOperations);
            return;
        }
    }

    processStateOperations(stateOperations);
}

const processStateOperations = (stateOperations: HistoryOperationState[]) => {
    stateOperations.forEach((op) => window.history[op.type](op.data, "", op.hash));
}

const deferHistoryOperation = (historyOperation: HistoryOperation) => {
    if (!deferredHistoryOperations.length) fastRaf(applyDeferredHistoryOperations);

    deferredHistoryOperations.push(historyOperation);
}

const resetHistory = () => {
    historyCursor = 0;
    historyState = [{
        index: 0,
        onBack: () => window.history.back(),
    }];

    window.history.replaceState({ index: 0, historyUniqueSessionId }, PATH_BASE);
}

resetHistory();

const cleanupClosed = (alreadyClosedCount = 1) => {
    let countClosed = alreadyClosedCount;

    for (let i = historyCursor - 1; i > 0; i--) {
        if (!historyState[i].isClosed) break;
        countClosed++;
    }

    if (countClosed) {
        isAlteringHistory = true;

        deferHistoryOperation({
            type: "go",
            delta: -countClosed,
        });
    }

    return countClosed;
}

const cleanupTrashedState = () => {
    let isAnimationDisabled = false;

    for (let i = historyState.length - 1; i > 0; i--) {
        if (historyState[i].isClosed) continue;

        if (!isAnimationDisabled && isSafariGestureAnimation) {
            isAnimationDisabled = true;
        }

        historyState[i].onBack?.();
    }

    resetHistory();
}

window.addEventListener("popstate", ({ state }: PopStateEvent) => {
    if (isAlteringHistory) {
        isAlteringHistory = false;

        if (deferredPopstateOperations.length) {
            processStateOperations(deferredPopstateOperations);
            deferredPopstateOperations = [];
        }

        return;
    }

    if (!state) {
        cleanupTrashedState();

        if (!window.location.hash) {
          return;
        }
        
        return;
    }

    const { index, historyUniqueSessionId: previousUniqueSessionId } = state;

    if (previousUniqueSessionId !== historyUniqueSessionId) {
        return cleanupTrashedState();
    }

    if (index === historyCursor) return;

    if (index < historyCursor) {
        let alreadyClosedCount = 0;
        let isAnimationDisabled = false;

        for (let i = historyCursor; i > index - alreadyClosedCount; i--) {
            if (historyState[i].isClosed) {
                alreadyClosedCount++;
                continue;
            }
          
            if (!isAnimationDisabled && isSafariGestureAnimation) {
                isAnimationDisabled = true;
            }

            historyState[i].onBack?.();
        }

        const countClosed = cleanupClosed(alreadyClosedCount);
        historyCursor += index - historyCursor - countClosed;

        if (historyCursor < 0) historyCursor = 0;
    } else if (index > historyCursor) {
        isAlteringHistory = true;

        deferHistoryOperation({
            type: "go",
            delta: -(index - historyCursor),
        });
    }
});

export default function useHistoryBack({
    isActive,
    shouldBeReplaced,
    hash,
    onBack,
}: {
    isActive?: boolean;
    shouldBeReplaced?: boolean;
    hash?: string;
    title?: string;
    onBack: VoidFunction;
}) {
    const indexRef = useRef<number>();
    const wasReplaced = useRef(false);

    const isFirstRender = useRef(true);

    const pushState = (forceReplace = false) => {
        const shouldReplace = forceReplace || historyState[historyCursor].shouldBeReplaced;
        indexRef.current = shouldReplace ? historyCursor : ++historyCursor;

        historyCursor = indexRef.current;

        const previousRecord = historyState[indexRef.current];
        if (previousRecord && !previousRecord.isClosed) previousRecord.markReplaced?.();

        historyState[indexRef.current] = {
            index: indexRef.current,
            onBack,
            shouldBeReplaced,
            markReplaced: () => {
              wasReplaced.current = true;
            },
        };
      
        for (let i = indexRef.current + 1; i < historyState.length; i++) delete historyState[i];

        deferHistoryOperation({
            type: shouldReplace ? "replaceState" : "pushState",
            data: {
              index: indexRef.current,
              historyUniqueSessionId,
            },
            hash: hash ? `#${hash}` : undefined,
        });
    };

    const processBack = () => {
        if (indexRef.current && historyState[indexRef.current] && !wasReplaced.current) {
            historyState[indexRef.current].isClosed = true;
            wasReplaced.current = true;

            if (indexRef.current === historyCursor && !shouldBeReplaced) historyCursor -= cleanupClosed();
        }
    };

    useEffect(() => {
        isFirstRender.current = false;

        return () => {
            if (!isActive || wasReplaced.current) return;
            processBack();
        };
    }, []);

    useOnChange(() => {
        if (isFirstRender.current && !isActive) return;

        if (isActive) pushState();
        else processBack();
    }, [isActive]);
}
