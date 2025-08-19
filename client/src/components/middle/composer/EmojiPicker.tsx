import React, { 
    useRef, 
    useEffect, 
    useCallback 
} from "react";

import useLang from "../../../hooks/useLang";
import smoothScroll from "../../../utils/smoothScroll";
import createClassName from "../../../utils/createClassName";

import { 
    Emoji,
    EmojiData, 
    EmojiModule, 
    EmojiRawData, 
    uncompressEmoji,
    unifiedToNative,
} from "../../../utils/emoji";

import Icon from "../../ui/Icon";
import Loader from "../../ui/Loader";
import ContextMenu from "../../ui/ContextMenu";

import "./EmojiPicker.scss";

let emojiDataPromise: Promise<EmojiRawData>;
let emojiRawData: EmojiRawData;
let emojiData: EmojiData;

const SortedCategories = [
    { title: "People", icon: "sentiment_satisfied", fullName: "People & Body" },
    { title: "Nature", icon: "nature", fullName: "Animals & Nature" },
    { title: "Food", icon: "local_cafe", fullName: "Food & Drink" },
    { title: "Activity", icon: "sports_soccer", fullName: "Activities" },
    { title: "Travel", icon: "directions_car", fullName: "Travel & Places" },
    { title: "Objects", icon: "emoji_objects", fullName: "Objects" },
    { title: "Symbols", icon: "translate", fullName: "Symbols" },
    { title: "Flags", icon: "flag", fullName: "Flags" },
];

type OwnProps = {
    onEmojiSelect: (emoji: string) => void;
}

const EmojiPicker: React.FC<OwnProps> = ({ onEmojiSelect }) => {
    const lang = useLang();

    const contentRef = useRef<HTMLDivElement>(null);

    const handleScrollToCategory = (categoryName: string) => {
        if (!emojiData) return;

        const container = contentRef.current;
        const categoryInnerEl = document.querySelector(`.emoji-category[data-category="${categoryName}"]`) as HTMLElement;

        if (!categoryInnerEl || !container) return;

        smoothScroll(container, categoryInnerEl, "start");
    }

    const handleEmojiClick = useCallback((e: React.MouseEvent<HTMLDivElement, MouseEvent>, native: string) => {
        e.preventDefault();
    
        onEmojiSelect(native);
    }, [onEmojiSelect]);

    useEffect(() => {
        ensureEmojiData();
    }, []);

    const renderHeader = () => {
        return (
            <div className="emoji-picker-header">
                {SortedCategories.map((category, i) => (
                    <div 
                        key={i}
                        className="category-button"
                        title={lang(`Middle.EmojiCategory${category.title}`)}
                        onClick={() => handleScrollToCategory(category.fullName)}
                    >
                        <Icon icon={category.icon} />
                    </div>
                ))}
            </div>
        );
    }

    const renderCategory = (category: typeof SortedCategories[0], eachIndex: number) => {
        const allEmojis = emojiData.emojis;
        
        const currentCategory = emojiData.categories[category.fullName];
        return (
            <div 
                key={eachIndex}
                className="emoji-category"
                data-category={category.fullName}
            >
                <div className="title">{lang(`Middle.EmojiCategory${category.title}`)}</div>
                <div className="emoji-grid">
                    {currentCategory.emojis.map((emoji, i) => {
                        const extended = allEmojis[emoji];
                        const native = unifiedToNative(extended.native);

                        return (
                            <div 
                                key={i} 
                                title={extended.name} 
                                className="EmojiButton" 
                                onMouseDown={e => handleEmojiClick(e, native)}
                            >
                                <img 
                                    alt={native}
                                    draggable={false}
                                    src={`./img-apple-64/${extended.image}`} 
                                    loading="lazy" 
                                />
                            </div>
                        )
                    })}
                </div>
            </div>
        )
    }

    const renderContent = () => {
        if (!emojiData) return <Loader />

        return SortedCategories.map(renderCategory)
    }

    return (
        <ContextMenu
            className="EmojiPicker"
            originOpen="left top"
            origin="left bottom"
            instanceClose={false}
        >
            {renderHeader()}

            <div className="emoji-picker-content custom-scroll" ref={contentRef}>
                {renderContent()}
            </div>

            <div className="emoji-picker-footer" />
        </ContextMenu>
    );
}

async function ensureEmojiData() {
    if (!emojiDataPromise) {
        emojiDataPromise = import("emoji-datasource-apple/emoji.json") as unknown as Promise<EmojiModule>;
        emojiRawData = await emojiDataPromise;
        
        emojiData = uncompressEmoji(emojiRawData);
    }
  
    return emojiDataPromise;
}

export default EmojiPicker;