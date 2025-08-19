import React, { 
    useRef, 
    useMemo, 
    Fragment,
    useState,
    useEffect,
    useContext
} from "react";

import ENV from "../../utils/environment";
import Context from "../../utils/context";
import fileSize from "../../utils/fileSize";
import download from "../../utils/download";
import useHistoryBack from "../../hooks/useHistory";
import createClassName from "../../utils/createClassName";
import keyboardListeners from "../../utils/keyboardListeners";
import calculateMediaImage from "./helpers/calculateMediaImage";

import { debounce } from "../../utils/schedulers";
import { MainContextDestructor } from "../main/helpers/mainContext";

import Icon from "../ui/Icon";
import Media from "./Media";
import Loader from "../ui/Loader";

import "./MediaViewer.scss";

const MINIMUM_ZOOM = 1;
const MAXIMUM_ZOOM = 4;

type ComponentState = {
    active: boolean;
    zoom: number;
    isLoadingInfo: boolean;
    currentMediaInfo: {
        name: string;
        subtitle: string;
    };
}

const MediaViewer: React.FC = () => {
    const { context, setContext }: MainContextDestructor = useContext(Context);

    const MediaViewerState = context.current.MediaViewer;

    const imageRef = useRef<HTMLImageElement>(null);
    const toolbarRef = useRef<HTMLDivElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);

    const env = ENV.get();
    const currentMedia = MediaViewerState.media;

    const [ state, setState ] = useState<ComponentState>({
        active: false,
        zoom: 1,
        isLoadingInfo: false,
        currentMediaInfo: {
            name: "unnamed",
            subtitle: "0 B"
        }
    });

    const defineStylesheet = (elem: HTMLElement, styles: { [k: string]: string }) => {
        Object.keys(styles).forEach(key => {
            // @ts-ignore
            elem.style[key] = styles[key];
        });
    } 

    useMemo(() => {
        setState(prev => ({
            ...prev,
            zoom: 1,
            active: null !== currentMedia
        }));
    }, [ currentMedia ]);

    useEffect(() => {
        var image = imageRef.current;
        var container = imageContainerRef.current!;
        var protoImage = MediaViewerState.ref?.current;

        if (protoImage && image) {
            let protoRect = protoImage.getBoundingClientRect();
            
            defineStylesheet(image, {
                width: `${protoImage.width}px`, height: `${protoRect.height}px`,
                opacity: "1",
                top: `${protoRect.top}px`, left: `${protoRect.left}px`
            });

            debounce(() => {
                if (!container || !image) return;

                defineStylesheet(image, {
                    ...calculateMediaImage(container, image, env.isMobile ? 0 : 16),
                    transition: "all 200ms cubic-bezier(0.33, 1, 0.68, 1)"
                });
            }, 65, false)();
        }

        var handleWheel = (e: WheelEvent) => {
            var { deltaY } = e;

            setState(prev => {
                var current = prev.zoom + -deltaY * 0.002;

                if (current <= MINIMUM_ZOOM) current = MINIMUM_ZOOM;
                if (current >= MAXIMUM_ZOOM) current = MAXIMUM_ZOOM;

                image!.style.transform = `scale(${current})`;

                return {
                    ...prev,
                    zoom: current
                }
            });
        }

        if (!currentMedia) return window.removeEventListener("wheel", handleClose);

        window.addEventListener("wheel", handleWheel);
    }, [currentMedia]);

    const handleOpenNewTab = () => null !== currentMedia && window.open(currentMedia);
    const downloadCurrent = () => null !== currentMedia && download(currentMedia, currentMedia.split("/").pop() || "unnamed");

    const closeDebounce = debounce(() => {
        setContext(prev => ({
            ...prev,
            current: {
                ...prev.current,
                MediaViewer: {
                    media: null,
                    ref: null
                }
            }
        }));
    }, 250, false);

    const handleClose = () => {
        setState(prev => ({ ...prev, active: false }));

        var image = imageRef.current;
        var protoImage = MediaViewerState.ref?.current;

        if (protoImage && image) {
            let protoRect = protoImage.getBoundingClientRect();

            defineStylesheet(image, {
                transform: "scale(1)",
                width: `${protoImage.width}px`, height: `${protoRect.height}px`,
                top: `${protoRect.top}px`, left: `${protoRect.left}px`
            });
        }

        closeDebounce();
    }

    const debounceHandleClose = debounce(handleClose, 250, false);

    useEffect(() => state.active ? keyboardListeners({ 
        onEsc: debounceHandleClose 
    }) : undefined, [ state.active ]);

    useHistoryBack({
        isActive: state.active,
        onBack: debounceHandleClose
    });

    useEffect(() => {
        if (env.isMobile) return;
        if (!currentMedia || !imageRef.current) return;

        setState(prev => ({ ...prev, isLoadingInfo: true }));

        const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d");
        if (!canvas || !ctx) return;

        var image = imageRef.current;
        image.onload = function() {
            canvas.width = image.naturalWidth;
            canvas.height = image.naturalHeight;
            ctx.drawImage(image, 0, 0);

            return canvas.toBlob(blob => {
                const filename = String(currentMedia!.split("/").pop()?.split("?")[0]);
                const type = filename.split(".")[1];
                const resolution = `${image.naturalWidth}x${image.naturalHeight}`;

                return setState(prev => ({
                    ...prev,
                    isLoadingInfo: false,
                    currentMediaInfo: {
                        name: filename,
                        subtitle: `${type && type.toUpperCase() || "Image"} / ${resolution} / ${String(fileSize(blob!.size))}`
                    }
                }));
            });
        }
    }, [ currentMedia ]);

    const fullClassName = createClassName(
        "MediaViewer",
        env.isMobile && "mobile-view",
        state.active ? "active" : "inactive"
    );

    return (
        <div className={fullClassName}>
            <div className="media-viewer-header" ref={toolbarRef}>
                <div className="meta">
                    {state.isLoadingInfo && <Loader />}
                    {!state.isLoadingInfo && !env.isMobile && (
                        <Fragment>
                            {!env.isMobile && currentMedia && <div className="miniature">
                                <Media imageURL={String(currentMedia)} shouldView={false} round />
                            </div>}
                            <div className="info">
                                <div className="name">{state.currentMediaInfo.name}</div>
                                <div className="subtitle">{state.currentMediaInfo.subtitle}</div>
                            </div>
                        </Fragment>
                    )}
                </div>

                <div className="tools">
                    <div className="tool-button ripple" onClick={handleOpenNewTab} title="Open in new tab">
                        <Icon icon="open_in_new" />
                    </div>
                    <div className="tool-button ripple" title="Download" onClick={downloadCurrent}>
                        <Icon icon="download" />
                    </div>
                    <div className="tool-button ripple" onClick={handleClose} title="Close">
                        <Icon icon="close" />
                    </div>
                </div>
            </div>
            <div className="content" onClick={handleClose} ref={imageContainerRef}>
                {currentMedia && (
                    <img src={currentMedia} ref={imageRef} draggable={false} />
                )}
            </div>
        </div>
    );
}

export default MediaViewer;