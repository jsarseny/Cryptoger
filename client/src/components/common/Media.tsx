import React, { 
    useRef, 
    useState, 
    useContext
} from "react";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import createClassName from "../../utils/createClassName";
import { MainContextDestructor } from "../main/helpers/mainContext";

import "./Media.scss";

type OwnProps = {
    className?: string;
    round?: boolean;
    shouldView?: boolean;
    alt?: string;
    imageURL: string;
}

const Media: React.FC<OwnProps> = function({
    className,
    round,
    shouldView = true,
    alt,
    imageURL
}) {
    const { context, setContext }: MainContextDestructor = useContext(Context);

    const mediaRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    const [ viewed, setViewed ] = useState<boolean>(false);

    const env = ENV.get();
    const handleCloseView = () => setViewed(false);

    const handleClick = () => {
        if (!shouldView) return false;
        return setContext(prev => ({
            ...prev,
            current: {
                ...prev.current,
                MediaViewer: {
                    media: viewed ? null : imageURL,
                    ref: viewed ? null : imageRef
                }
            }
        }));
    }

    const fullClassName = createClassName(
        "Media", 
        className, 
        round && "round",
        env.isMobile && shouldView && "mobile-view",
        !shouldView && "disable-view"
    );
    
    return (
        <div className={fullClassName} ref={mediaRef} onClick={handleClick} >
            <img src={imageURL} alt={alt} decoding="async" ref={imageRef} />
        </div>
    );
}

export default Media;