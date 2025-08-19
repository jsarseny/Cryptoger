import React, { 
    useRef,
    useState,
    useEffect,
    useContext
} from "react";

import ENV from "../../../utils/environment";
import Context from "../../../utils/context";
import useFlag from "../../../hooks/useFlag";
import createClassName from "../../../utils/createClassName";

import { MESSAGE_TEXT_LIMIT } from "../MiddleFooter";
import { setMessageInputHtml } from "./Composer";
import { ComposerStateDispatch } from "../../main/MiddleColumn";
import { MainContextDestructor } from "../../main/helpers/mainContext";
import { renderTextWithEntities } from "../../common/helpers/renderMessageText";
import { selectLastOwnMessage, selectMessageId } from "../../../modules/selectors/messages";

import { 
    isEmptyInput, 
    parseMarkdown,
    shouldShowPlaceholder
} from "../helpers/messageText";

import TextFormatter from "./TextFormatter";

import "./MessageInput.scss";

export const isSelectionInsideInput = (selectionRange: Range, inputId: string) => {
    const { commonAncestorContainer } = selectionRange;

    let iterations = 1;
    let parentNode: HTMLElement | null = commonAncestorContainer as HTMLElement;

    while (parentNode && parentNode.id !== inputId && iterations < 5) {
        parentNode = parentNode.parentElement;
        iterations++;
    }

    return Boolean(parentNode && parentNode.id === inputId);
}

type OwnProps = {
    text: string;
    placeholder: string;
    onUpdate: (html: string) => void;
    onSend: () => void;
    onFilePaste: (files: FileList | File[] | null) => void;
}

const MessageInput: React.FC<OwnProps> = ({
    text,
    placeholder,
    onUpdate,
    onSend,
    onFilePaste
}) => {
    const { context }: MainContextDestructor = useContext(Context);
    const { ComposerState, setComposerState }: ComposerStateDispatch = useContext(Context);

    const [ selectedRange, setSelectedRange] = useState<Range>();
    const [ isPlaceholderShown, setIsPlaceholderShown ] = useState<boolean>(true);
    const [ textFormatterAnchor, setTextFormatterAnchor ] = useState({ x: 0, y: 0 });
    const [ isTextFormatterOpen, openTextFormatter, closeTextFormatter ] = useFlag(false);

    const inputRef = useRef<HTMLDivElement>(null);

    const env = ENV.get();

    const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
        e.preventDefault();
        const { clipboardData } = e;
        
        const text = clipboardData.getData("text/plain").substring(0, MESSAGE_TEXT_LIMIT);
        if (text) {
            let parsedText = parseMarkdown(text);

            window.document.execCommand("insertText", false, parsedText);
        }
        
        const media = Array.from(clipboardData.items).find((item) => /^image\//.test(item.type) && item.kind === "file");
        const file = media && media.getAsFile();

        if (file) return onFilePaste([ file ]);
    }

    const handleInput = (e: React.KeyboardEvent<HTMLDivElement>) => {
        var { innerHTML, textContent } = e.currentTarget || inputRef.current!;

        var shouldPlaceholder = shouldShowPlaceholder(innerHTML);
        var isEmpty = isEmptyInput(innerHTML);

        setIsPlaceholderShown(shouldPlaceholder);
        onUpdate(shouldPlaceholder || isEmpty ? "" : innerHTML);
    }

    const handleKeyDown = async (e: React.KeyboardEvent<HTMLDivElement>) => {
        function handleKeyUp() {
            handleSelection();
      
            e.target.removeEventListener("keyup", handleKeyUp);
        }

        var shouldPlaceholder = shouldShowPlaceholder(e.currentTarget.innerHTML);

        if (e.key === "Enter" && !e.shiftKey && !env.isMobile) {
            e.preventDefault();
            e.stopPropagation();

            onSend();
        } else if (e.key === "ArrowUp" && shouldPlaceholder) {
            e.preventDefault();
            
            const editableMessage = await selectLastOwnMessage(context.dialogId);

            if (editableMessage) setComposerState(prev => ({
                ...prev,
                message: {
                    ...prev.message,
                    editableId: editableMessage.id
                }
            }));
        } else e.target.addEventListener("keyup", handleKeyUp);

        return true;
    }

    const checkSelection = () => {
        const selection = window.getSelection();
        if (!selection || !selection.rangeCount) {
            closeTextFormatter();
            return false;
        }
    
        const selectionRange = selection.getRangeAt(0);
        const selectedText = selectionRange.toString().trim();

        if (
            !isSelectionInsideInput(selectionRange, "message-input")
            || !selectedText
            || !selectionRange.START_TO_END
        ) {
            closeTextFormatter();
            return false;
        }
    
        return true;
    }
    
    const handleSelection = () => {
        if (!checkSelection()) return;
    
        const selectionRange = window.getSelection()!.getRangeAt(0);
        const selectionRect = selectionRange.getBoundingClientRect();
        const inputRect = inputRef.current!.getBoundingClientRect();
    
        let x = (selectionRect.left + selectionRect.width / 2) - inputRect.left;
    
        if (x < 90) x = 90;
        else if (x > inputRect.width - 90) x = inputRect.width - 90;
    
        setTextFormatterAnchor({
            x,
            y: selectionRect.top - inputRect.top,
        });
    
        openTextFormatter();
        setSelectedRange(selectionRange);
    }

    const handleMouseDown = (event: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
        function handleMouseUp() {
            handleSelection();
    
            event.target.removeEventListener("mouseup", handleMouseUp);
        }
    
        if (event.button !== 2) {
            return event.target.addEventListener("mouseup", handleMouseUp);
        }
    }

    useEffect(() => {
        let { editableId } = ComposerState.message;
        let input = inputRef.current!;

        var setHtml = (html: string) => {
            setMessageInputHtml(html);
            onUpdate(html);
        }

        if (!editableId) return setHtml("");

        (async () => {
            const message = await selectMessageId(editableId);

            if (!message) return;

            const renderedText = renderTextWithEntities(
                message.content.text,
                message.content.entities,
                undefined, undefined, true
            ).join("");

            setHtml(renderedText);
            setIsPlaceholderShown(false);

            const range = document.createRange();
            range.selectNodeContents(input);
            range.collapse(false);

            const sel = window.getSelection();
            sel?.removeAllRanges();
            sel?.addRange(range);
        })();
    }, [ComposerState.message.editableId]);

    const className = "editable-content custom-scroll";

    return (
        <div className="MessageInput">
            <div
                ref={inputRef}
                contentEditable
                className={className}
                id="message-input" 
                tabIndex={1}
                onInput={handleInput}
                onKeyDown={handleKeyDown}
                onMouseDown={handleMouseDown}
                onPaste={handlePaste}
            />
            <span className={createClassName(
                "placeholder",
                isPlaceholderShown && "shown"
            )}>{placeholder}</span>

            <TextFormatter 
                open={isTextFormatterOpen}
                range={selectedRange!}
                anchor={textFormatterAnchor}
                onClose={closeTextFormatter}
            />
        </div>
    );
}

export default MessageInput;