import React, { 
    useRef, 
    useState, 
    useEffect,
    useCallback
} from "react";

import useClickAway from "../../../hooks/useClickAway";
import useFlag from "../../../hooks/useFlag";
import useLang from "../../../hooks/useLang";
import createClassName from "../../../utils/createClassName";
import keyboardListeners from "../../../utils/keyboardListeners";

import Icon from "../../ui/Icon";

import "./TextFormatter.scss";

const fragmentElement = document.createElement("div");

interface SelectedTextFormats {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    strikethrough?: boolean;
}

const TEXT_FORMAT_BY_TAG_NAME: Record<string, keyof SelectedTextFormats> = {
    B: "bold",
    STRONG: "bold",
    I: "italic",
    EM: "italic",
    U: "underline",
    DEL: "strikethrough"
};

interface AnchorPosition {
    x: number;
    y: number;
}

type OwnProps = {
    open: boolean;
    anchor: AnchorPosition;
    range: Range;
    onClose: () => void;
}

const TextFormatter: React.FC<OwnProps> = ({
    open,
    anchor,
    range,
    onClose
}) => {
    const [ selectedFormats, setSelectedFormats ] = useState<SelectedTextFormats>({});

    const [ isLinkInputOpen, openLinkInput, closeLinkInput ] = useFlag(false);
    const [ linkUrl, setLinkUrl ] = useState("");

    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const lang = useLang();

    const restoreSelection = () => {
        if (!range) return;
    
        const selection = window.getSelection();
        if (selection) {
            selection.removeAllRanges();
            selection.addRange(range);
        }
    }

    const getSelectedText = useCallback(() => {
        if (!range) return undefined;

        fragmentElement.innerText = range.toString();
    
        return fragmentElement.innerHTML;
    }, [range]);
    
    const getSelectedElement = useCallback(() => {
        if (!range) return undefined;
    
        return range.commonAncestorContainer.parentElement;
    }, [range]);

    function getFormatButtonClassName(key: keyof SelectedTextFormats) {
        if (selectedFormats[key]) {
          return "button active";
        }
    
        if (key === "strikethrough") {
          if (Object.keys(selectedFormats).some(
            (fKey) => fKey !== key && !!selectedFormats[fKey as keyof SelectedTextFormats],
          )) {
            return "button disabled";
          }
        } else if (selectedFormats.strikethrough) {
          return "button disabled";
        }
    
        return "button";
    }

    const handleBoldText = useCallback(() => {
        setSelectedFormats(prev => {
            document.execCommand(prev.bold ? "removeFormat" : "bold");
            Object.keys(prev).forEach((key) => {
                if ((key === "italic" || key === "underline") && !!prev[key]) {
                    document.execCommand(key);
                }
            });
          
            return {
                ...prev,
                bold: !prev.bold,
            };
        });
    }, []);

    const handleItalicText = useCallback(() => {
        document.execCommand("italic");
        setSelectedFormats(prev => ({
            ...prev,
            italic: !prev.italic,
        }));
    }, []);

    const handleUnderlinedText = useCallback(() => {
        document.execCommand("underline");
        setSelectedFormats(prev => ({
            ...prev,
            underline: !prev.underline,
        }));
    }, []);

    const handleStrikethroughText = useCallback(() => {
        if (selectedFormats.strikethrough) {
            const element = getSelectedElement();

            if (
                !range
                || !element
                || element.tagName !== "DEL"
                || !element.textContent
            ) return;
          
            element.replaceWith(element.textContent);
            setSelectedFormats(prev => ({
                ...prev,
                strikethrough: false,
            }));
          
            return;
        }
    
        const text = getSelectedText();
        document.execCommand("insertHTML", false, `<del>${text}</del>`);
        onClose();
    }, [
        getSelectedElement, getSelectedText, onClose,
        range, selectedFormats.strikethrough,
    ]);

    const handleInsertUrl = () => {
        const formattedLinkUrl = encodeURI(linkUrl.includes("://") ? linkUrl : `http://${linkUrl}`);
    
        const text = getSelectedText();
        restoreSelection();

        document.execCommand(
            "insertHTML", false,
            `<a href=${formattedLinkUrl} dir="auto">${text}</a>`,
        );

        onClose();
    }

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === "Enter" && isLinkInputOpen) {
            handleInsertUrl();
            e.preventDefault();
        }
    }

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        const HANDLERS_BY_KEY_CODE: Record<string, Function> = {
            KeyK: openLinkInput,
            KeyB: handleBoldText,
            KeyU: handleUnderlinedText,
            KeyI: handleItalicText,
            KeyS: handleStrikethroughText,
        };
    
        const handler = HANDLERS_BY_KEY_CODE[e.code];
    
        if (
            e.altKey
            || !(e.ctrlKey || e.metaKey)
            || !handler
        ) return;
    
        e.preventDefault();
        e.stopPropagation();
        handler();
    }, [
        handleBoldText, handleItalicText, handleUnderlinedText,
        handleStrikethroughText, openLinkInput
    ]);
    
    useEffect(() => {
        if (open) document.addEventListener("keydown", handleKeyDown);
    
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [open, handleKeyDown]);

    useEffect(() => {
        if (isLinkInputOpen) inputRef.current?.focus();
        else setLinkUrl("");
    }, [isLinkInputOpen]);

    useEffect(() => {
        if (!open || !range) return;
    
        const selectedFormats: SelectedTextFormats = {};
        var { parentElement } = range.commonAncestorContainer;

        while (parentElement && parentElement.id !== "message-input") {
            const textFormat = TEXT_FORMAT_BY_TAG_NAME[parentElement.tagName];

            if (textFormat) selectedFormats[textFormat] = true;

            parentElement = parentElement.parentElement;
        }
    
        setSelectedFormats(selectedFormats);
    }, [open, range]);

    useEffect(() => {
        if (open) return keyboardListeners({ onEsc: onClose });

        return closeLinkInput();
    }, [open]);

    useClickAway(containerRef, () => {
        open ? onClose() : undefined
    });

    if (!open) return <></>

    const isLinkConfirmDisabled = !linkUrl.length;

    const fullClassName = createClassName(
        "TextFormatter",
        "opacity-transition",
        open && "open",
        isLinkInputOpen && "link-input-open"
    );

    const style = {
        left: `${anchor.x}px`,
        top: `${anchor.y}px`
    }

    return (
        <div className={fullClassName} style={style} ref={containerRef}>
            <div className="text-formatter-buttons">
                <div className="button" title={lang("Middle.TextFormatterLink")} onClick={openLinkInput}>
                    <Icon icon="link" />
                </div>
                <div className="divider" />
                <div 
                    onClick={handleBoldText}
                    className={getFormatButtonClassName("bold")}
                >
                    <Icon icon="format_bold" title={lang("Middle.TextFormatterBold")} />
                </div>
                <div 
                    onClick={handleItalicText}
                    className={getFormatButtonClassName("italic")}
                >
                    <Icon icon="format_italic" title={lang("Middle.TextFormatterItalic")} />
                </div>
                <div 
                    onClick={handleStrikethroughText}
                    className={getFormatButtonClassName("strikethrough")}
                >
                    <Icon icon="format_strikethrough" title={lang("Middle.TextFormatterStrikethrough")} />
                </div>
                <div 
                    onClick={handleUnderlinedText}
                    className={getFormatButtonClassName("underline")}
                >
                    <Icon icon="format_underlined" title={lang("Middle.TextFormatterUnderlined")} />
                </div>
            </div>

            <div className="link-entity-editor">
                <div className="button" title={lang("Misc.Cancel")} onClick={closeLinkInput}>
                    <Icon icon="arrow_back" />
                </div>
                <div className="divider" />
                <div className="link-input-container">
                    <input 
                        type="text" 
                        ref={inputRef}
                        value={linkUrl}
                        placeholder={lang("Middle.TextFormatterLinkPlaceholder")}
                        onKeyDown={handleInputKeyDown}
                        onChange={e => setLinkUrl(e.target.value)}
                    />
                </div>
                <div className="divider" />
                <div 
                    title={lang("Misc.Confirm")}
                    onClick={isLinkConfirmDisabled ? undefined : handleInsertUrl}
                    className={createClassName("button confirm-link", isLinkConfirmDisabled && "disabled")} 
                >
                    <Icon icon="done" />
                </div>
            </div>
        </div>
    );
}

export default TextFormatter;