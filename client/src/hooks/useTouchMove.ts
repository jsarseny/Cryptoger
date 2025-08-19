type OwnProps = {
    element: HTMLElement;
    onMove?: (deltaX: number, deltaY: number) => void;
    onCancel?: () => void;
    onRightSlide?: () => void;
}

type useTouchMoveHook = (arg: OwnProps) => void;;

const useTouchMove: useTouchMoveHook = ({
    element,
    onMove,
    onCancel,
    onRightSlide
}) => {
    const touchState = {
        startX: 0,
        startY: 0,
        moveX: 0,
        moveY: 0,
        renders: 0,
        stopped: false
    }

    const getDelta = () => {
        return {
            deltaX: touchState.moveX - touchState.startX,
            deltaY: touchState.moveY - touchState.startY
        }
    }

    element.addEventListener("touchstart", ev => {
        const touch = ev.changedTouches[0];

        touchState.startX = touch.clientX;
        touchState.startY = touch.clientY;
        touchState.moveX = touch.clientX;
        touchState.moveY = touch.clientY;
        touchState.renders = 0;
        touchState.stopped = false;
    });

    element.addEventListener("touchmove", ev => {
        if (touchState.stopped) return;

        // @ts-ignore
        //const { path } = ev;
        //if (path[0].localName == "input") return;

        const touch = ev.changedTouches[0];

        touchState.moveX = touch.clientX;
        touchState.moveY = touch.clientY;

        var { deltaX, deltaY } = getDelta();

        if (
            (!touchState.renders && Math.abs(deltaY) > 5)
            || Math.abs(deltaX) <= Math.abs(deltaY)
        ) return touchState.stopped = true;

        if (deltaX < 0) deltaX = 0;

        if (onMove) onMove(deltaX, deltaY);

        element.style.transition = "all 0s";
        element.style.left = `${deltaX}px`;
        touchState.renders += 1;
    });

    element.addEventListener("touchend", ev => {
        var { deltaX } = getDelta();

        element.style.transition = "";

        if (deltaX > element.offsetWidth / 3 && !touchState.stopped) {
            element.style.left = "";

            if (onRightSlide) onRightSlide();
        } else {
            element.style.left = "";

            if (onCancel) onCancel();
        };
    });
}

export default useTouchMove;