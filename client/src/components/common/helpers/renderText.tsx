import React from "react";
import createClassName from "../../../utils/createClassName";
import { fixNonStandardEmoji, nativeToUnified } from "../../../utils/emoji";
import EMOJI_REGEX, { removeVS16s } from "../../../utils/twemojiRegex";

type TextPart = string | Element | JSX.Element;

const RE_LETTER_OR_DIGIT = /^[\d\wа-яё]$/i;
const SIMPLE_MARKDOWN_REGEX = /(\*\*|__).+?\1/g;
const RE_LINK_TEMPLATE = "((ftp|https?):\\/\\/)?((www\\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\\.[a-zA-Z0-9()]{1,63})\\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)";

export default function renderText(
    part: TextPart,
    filters: Array<(
        "escape_html" | "emoji" | "emoji_html" | "br" | "br_html" | "highlight" | "links" |
        "simple_markdown" | "simple_markdown_html"
    )> = ["emoji"],
    params?: { highlight: string | undefined },
  ): TextPart[] {
    if (typeof part !== "string") return [part];
  
    return filters.reduce((text, filter) => {
        switch (filter) {
            case "escape_html":
                return escapeHtml(text);
            case "emoji":
                EMOJI_REGEX.lastIndex = 0;
                return replaceEmojis(text, "small", "jsx");
        
            case "emoji_html":
                EMOJI_REGEX.lastIndex = 0;
                return replaceEmojis(text, "small", "html");
        
            case "br":
                return addLineBreaks(text, "jsx");
        
            case "br_html":
                return addLineBreaks(text, "html");
        
            case "highlight":
                return addHighlight(text, params!.highlight);
        
            case "links":
                return addLinks(text);
        
            case "simple_markdown":
                return replaceSimpleMarkdown(text, "jsx");
        
            case "simple_markdown_html":
                return replaceSimpleMarkdown(text, "html");
        }
  
        return text;
    }, [part] as TextPart[]);
}

function escapeHtml(textParts: TextPart[]): TextPart[] {
  const divEl = document.createElement("div");
  return textParts.reduce((result, part) => {
    if (typeof part !== "string") {
      return [...result, part];
    }

    divEl.innerText = part;

    return [...result, divEl.innerHTML];
  }, [] as TextPart[]);
}

function addLineBreaks(textParts: TextPart[], type: "jsx" | "html"): TextPart[] {
    return textParts.reduce((result, part) => {
        if (typeof part !== "string") return [...result, part];

        return [
            ...result, ...part
            .split(/\r\n|\r|\n/g)
            .reduce((parts: TextPart[], line: string, i, source) => {
                const trimmedLine = line.trimLeft();
                const indentLength = line.length - trimmedLine.length;
                parts.push(String.fromCharCode(160).repeat(indentLength) + trimmedLine);
                
                if (i !== source.length - 1) {
                    parts.push(
                        type === "jsx" ? <br key={i} /> : "<br />",
                    );
                }
              
                return parts;
            }, [])
        ];
    }, [] as TextPart[]);
}

function replaceEmojis(textParts: TextPart[], size: "big" | "small", type: "jsx" | "html"): TextPart[] {
    return textParts.reduce((result, part) => {
        if (typeof part !== "string") return [...result, part];
      
        part = fixNonStandardEmoji(part);
        const parts = part.split(EMOJI_REGEX);
        const emojis = part.match(EMOJI_REGEX) || [];
        result.push(parts[0]);
      
        return emojis.reduce((emojiResult: TextPart[], emoji, i) => {
            const code = nativeToUnified(emoji)

            if (!code) return emojiResult;

            const className = createClassName(
                "emoji",
                size === "small" && "emoji-small",
            );

            if (type === "jsx") {
                emojiResult.push(
                    <img
                        key={i}
                    	className={className}
                    	src={`./img-apple-${size === "big" ? "160" : "64"}/${code}.png`}
                    	alt={emoji}
                    />,
                );
            }

            if (type === "html") {
                emojiResult.push(
                    `<img draggable="false" class="${className}" src="./img-apple-${size === "big" ? "160" : "64"}/${code}.png" alt="${emoji}" />`,
                );
            }
          
            const index = i * 2 + 2;
            if (parts[index]) {
                emojiResult.push(parts[index]);
            }
          
            return emojiResult;
        }, result);
    }, [] as TextPart[]);
}

function addHighlight(textParts: TextPart[], highlight: string | undefined): TextPart[] {
  	return textParts.reduce((result, part) => {
  	  	if (typeof part !== "string" || !highlight) {
  	  	  	return [...result, part];
  	  	}
	  
  	  	const lowerCaseText = part.toLowerCase();
  	  	const queryPosition = lowerCaseText.indexOf(highlight.toLowerCase());
  	  	const nextSymbol = lowerCaseText[queryPosition + highlight.length];
  	  	if (queryPosition < 0 || (nextSymbol && nextSymbol.match(RE_LETTER_OR_DIGIT))) {
  	  	  	return [...result, part];
  	  	}
	  
  	  	const newParts: TextPart[] = [];
  	  	newParts.push(part.substring(0, queryPosition));
  	  	newParts.push(
  	  	  	<span className="matching-text-highlight">
  	  	  	  	{part.substring(queryPosition, queryPosition + highlight.length)}
  	  	  	</span>,
  	  	);
  	  	newParts.push(part.substring(queryPosition + highlight.length));

  	  	return [...result, ...newParts];
  	}, [] as TextPart[]);
}

const RE_LINK = new RegExp(`${RE_LINK_TEMPLATE}`, "ig");

function addLinks(textParts: TextPart[]): TextPart[] {
    return textParts.reduce((result, part) => {
        if (typeof part !== "string") return [...result, part];
      
        const links = part.match(RE_LINK);
        if (!links || !links.length) return [...result, part];
      
        const content: TextPart[] = [];
        let nextLink = links.shift();
        let lastIndex = 0;

        while (nextLink) {
            const index = part.indexOf(nextLink, lastIndex);
            content.push(part.substring(lastIndex, index));
            
            if (nextLink.endsWith("?")) {
                nextLink = nextLink.slice(0, nextLink.length - 1);
            }
            
            content.push(
                <a href={nextLink}>{nextLink}</a>,
            );

            lastIndex = index + nextLink.length;
            nextLink = links.shift();
        }

        content.push(part.substring(lastIndex));
      
        return [...result, ...content];
    }, [] as TextPart[]);
}

function replaceSimpleMarkdown(textParts: TextPart[], type: "jsx" | "html"): TextPart[] {
  	return textParts.reduce((result, part) => {
  	  	if (typeof part !== "string") {
  	    	return [...result, part];
  	  	}

  	  	const parts = part.split(SIMPLE_MARKDOWN_REGEX);
  	  	const entities = part.match(SIMPLE_MARKDOWN_REGEX) || [];
  	  	result.push(parts[0]);

  	  	return entities.reduce((entityResult: TextPart[], entity, i) => {
  	  	  	if (type === "jsx") {
				entityResult.push(
					entity.startsWith("**")
						? <b>{entity.replace(/\*\*/g, "")}</b>
						: <i>{entity.replace(/__/g, "")}</i>,
				);
  	  	  	} else {
  	  	    	entityResult.push(
  	  	    	  	entity.startsWith("**")
  	  	    	    	? `<b>${entity.replace(/\*\*/g, "")}</b>`
  	  	    	    	: `<i>${entity.replace(/__/g, "")}</i>`,
  	  	    	);
  	  	  	}

  	  	  	const index = i * 2 + 2;
  	  	  	if (parts[index]) {
  	  	   		entityResult.push(parts[index]);
  	  	  	}

  	  	  	return entityResult;
  	  	}, result);
  	}, [] as TextPart[]);
}