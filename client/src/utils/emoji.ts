import EMOJI_REGEX, { removeVS16s } from "./twemojiRegex";

const EXCLUDE_EMOJIS = ["female_sign", "male_sign", "medical_symbol"];

const ISO_FLAGS_OFFSET = 127397;

export type EmojiCategory = {
    name: string;
    emojis: string[];
};
  
export type Emoji = {
    id: string;
    name: string;
    native: string;
    image: string;
};

export type EmojiWithSkins = Record<number, Emoji>;  
export type AllEmojis = Record<string, Emoji | EmojiWithSkins>;

export type EmojiRawData = typeof import("emoji-datasource-apple/emoji.json");
export type EmojiModule = EmojiRawData;

export type EmojiData = {
    categories: Record<string, EmojiCategory>;
    emojis: Record<string, Emoji>;
};

const EMOJI_EXCEPTIONS: [string | RegExp, string][] = [
    [/\u{1f3f3}\u200d\u{1f308}/gu, "\u{1f3f3}\ufe0f\u200d\u{1f308}"],
    [/\u{1f3f3}\u200d\u26a7\ufe0f/gu, "\u{1f3f3}\ufe0f\u200d\u26a7\ufe0f"],
    [/\u{1f937}\u200d\u2642[^\ufe0f]/gu, "\u{1f937}\u200d\u2642\ufe0f"],
];

export function unifiedToNative(unified: string) {
    const unicodes = unified.split("-");
    const codePoints = unicodes.map(i => parseInt(i, 16));

    return String.fromCodePoint(...codePoints);
}

export const LOADED_EMOJIS = new Set<string>();

export function handleEmojiLoad(event: React.SyntheticEvent<HTMLImageElement>) {
    event.currentTarget.classList.add("open");
    LOADED_EMOJIS.add(event.currentTarget.dataset.path!);
}

export function fixNonStandardEmoji(text: string) {
    if (!text.match(EMOJI_REGEX)) return text;
    for (const [regex, replacement] of EMOJI_EXCEPTIONS) {
        text = text.replace(regex, replacement);
    }

    return text;
}

export function nativeToUnified(emoji: string) {
    let code;
  
    if (emoji.length === 1) {
        code = emoji.charCodeAt(0).toString(16).padStart(4, "0");
    } else {
        const pairs = [];
        for (let i = 0; i < emoji.length; i++) {
            if (emoji.charCodeAt(i) >= 0xd800 && emoji.charCodeAt(i) <= 0xdbff) {
                if (emoji.charCodeAt(i + 1) >= 0xdc00 && emoji.charCodeAt(i + 1) <= 0xdfff) {
                    pairs.push(
                        (emoji.charCodeAt(i) - 0xd800) * 0x400
                        + (emoji.charCodeAt(i + 1) - 0xdc00) + 0x10000,
                    );
                }
            } else if (emoji.charCodeAt(i) < 0xd800 || emoji.charCodeAt(i) > 0xdfff) {
                pairs.push(emoji.charCodeAt(i));
            }
        }
      
        code = pairs.map((x) => x.toString(16).padStart(4, "0")).join("-");
    }
  
    return code;
}

function nativeToUnifiedExtended(emoji: string) {
    return nativeToUnified(removeVS16s(emoji));
}

export function uncompressEmoji(data: EmojiRawData): EmojiData {
    const emojiData: EmojiData = { categories: {}, emojis: {} };

    data = Array.from(data).sort((a, b) => {
        return a.sort_order > b.sort_order ? 1 : -1
    });

    data.forEach(emoji => {
        let emojiCategoryName = emoji.category;
        let currentCategory = emojiData.categories[emojiCategoryName];

        if (!currentCategory) {
            emojiData.categories[emojiCategoryName] = {
                name: emojiCategoryName,
                emojis: []
            }

            currentCategory = emojiData.categories[emojiCategoryName];
        }

        const Emoji = {
            id: emoji.name,
            name: emoji.short_name,
            native: emoji.unified,
            image: emoji.image,
        }

        currentCategory.emojis.push(Emoji.name);
        emojiData.emojis[Emoji.name] = Emoji;
    });

    emojiData.categories["People & Body"].emojis.unshift(
        ...emojiData.categories["Smileys & Emotion"].emojis
    );

    delete emojiData.categories["Smileys & Emotion"];
    delete emojiData.categories["Component"];

    return emojiData;
}

export function isoToEmoji(iso: string) {
    const code = iso.toUpperCase();

    if (!/^[A-Z]{2}$/.test(code)) return iso;

    // @ts-ignore
    const codePoints = [...code].map((c) => c.codePointAt(0)! + ISO_FLAGS_OFFSET);
    return String.fromCodePoint(...codePoints);
}

const DETECT_UP_TO = 6;
const MAX_LENGTH = DETECT_UP_TO * 8; 
const RE_EMOJI_ONLY = new RegExp(`^(?:${EMOJI_REGEX.source})+$`, "");

export const parseEmojiOnlyString = (text: string): number | false => {
    if (text.length > MAX_LENGTH) return false;

    const isEmojiOnly = Boolean(text.match(RE_EMOJI_ONLY));
    if (!isEmojiOnly) return false;

    let emojiCount = 0;
    while (EMOJI_REGEX.exec(text)) {
        emojiCount++;

        if (emojiCount > DETECT_UP_TO) {
            EMOJI_REGEX.lastIndex = 0;
            return false;
        }
    }

    return emojiCount;
};