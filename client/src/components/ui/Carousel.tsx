import React, { 
    useRef, 
    useState,
    Fragment,
    useEffect
} from "react";

import ENV from "../../utils/environment";
import createClassName from "../../utils/createClassName";

import Ripple from "./Ripple";

import "./Carousel.scss";

export interface CarouselElement {
    className?: string;
    text?: string;
    style?: React.CSSProperties;
    ripple?: boolean;
    onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}
export const CarouselElement: React.FC<CarouselElement> = ({
    className,
    text,
    style,
    ripple,
    onClick
}) => {
    if (!style && !text) return <div />
    const fullClassName = createClassName(
        "CarouselElement",
        className,
        ripple && "ripple",
        onClick && "clickable"
    );

    return (
        <div className={fullClassName} style={style} onClick={onClick}>
            {text && <div className="element-text">{text}</div>}
            {ripple && <Ripple />}
        </div>
    );
}

type OwnProps = {
    label?: string;
    className?: string;
    size?: "small" | "normal" | "big";
    elements: CarouselElement[]
}
type ComponentState = {
    hasPrevius: boolean;
    hasForward: boolean;
}

const Carousel: React.FC<OwnProps> = function({ 
    label, 
    className,
    size = "normal",
    elements
}) {
    const view = useRef<HTMLDivElement>(null);
    const [ scrollLeft, setScrollLeft ] = useState<number>(0);
    const [ state, setState ] = useState<ComponentState>({
        hasPrevius: false,
        hasForward: true
    });

    const env = ENV.get();
    const calculate = () => {
        const current = view.current;
        if (!current) return;
        var { hasPrevius, hasForward } = state;

        current.scroll({ left: scrollLeft, behavior: "smooth" });
        self.setTimeout(() => {
            hasPrevius = current.scrollLeft > 0;
            hasForward = (current.scrollLeft + current.offsetWidth) < current.scrollWidth;
    
            setState({ hasPrevius, hasForward });
        }, 400);
    }
    const handleSlide = (direction: "previus" | "forward") => {
        const current = view.current;
        if (
            !current 
            || (direction === "previus" && current.scrollLeft < 1)
            || (direction === "forward" && (current.scrollLeft + current.offsetWidth) >= current.scrollWidth)
        ) return setScrollLeft(scrollLeft);

        if (direction == "previus") setScrollLeft(current.scrollLeft - current.offsetWidth);
        else setScrollLeft(current.scrollLeft + current.offsetWidth);
    }
 
    const lowDetail = env.isMobile || env.isSingleColumnLayout;
    useEffect(calculate, [ scrollLeft ]);

    return (
        <div className={createClassName("Carousel", className, size)}>
            {label && <div className="label">{label}</div>}
            <div className="carousel-view">
                <div className={createClassName(
                    "scroll",
                    lowDetail ? "custom-scroll" : "hide-scroll"
                )} ref={view}>
                    {elements.map((element, i) => {
                        return <CarouselElement {...element} key={i} />
                    })}
                </div>
                
                {!lowDetail && (
                    <Fragment>
                        <div className={createClassName("previus", !state.hasPrevius && "hidden")} onClick={() => handleSlide("previus")}>
                            <i className="uil uil-angle-left" />
                        </div>
                        <div className={createClassName("forward", !state.hasForward && "hidden")} onClick={() => handleSlide("forward")}>
                            <i className="uil uil-angle-right" />
                        </div>
                    </Fragment>
                )}
            </div>
        </div>
    );
}

export default Carousel;