import React, { MouseEvent } from "react";
import renderText from "./renderText";

import { ApiMessageEntity, ApiMessageEntityTypes, ApiMessage } from "../../../api/types";

export type TextPart = string | Element | JSX.Element;

export function renderMessageText(message: ApiMessage, highlight?: string) {
  const { text, entities } = message.content;

  return renderTextWithEntities(text, entities, highlight);
}

interface IOrganizedEntity {
    entity: ApiMessageEntity;
    organizedIndexes: Set<number>;
    nestedEntities: IOrganizedEntity[];
}

function organizeEntity(
    entity: ApiMessageEntity,
    index: number,
    entities: ApiMessageEntity[],
    organizedEntityIndexes: Set<number>,
): IOrganizedEntity | undefined {
    const { offset, length } = entity;
    const organizedIndexes = new Set([index]);

    if (organizedEntityIndexes.has(index)) return undefined;

    const nestedEntities: IOrganizedEntity[] = [];
    const parsedNestedEntities = entities
        .filter((e, i) => i > index && e.offset >= offset && e.offset < offset + length)
        .map((e) => organizeEntity(e, entities.indexOf(e), entities, organizedEntityIndexes))
        .filter<IOrganizedEntity>(Boolean as any);

    parsedNestedEntities.forEach((parsedEntity) => {
        let isChanged = false;

        parsedEntity.organizedIndexes.forEach((organizedIndex) => {
            if (!isChanged && !organizedIndexes.has(organizedIndex)) {
                isChanged = true;
            }

            organizedIndexes.add(organizedIndex);
        });

        if (isChanged) nestedEntities.push(parsedEntity);
    });

    return {
        entity,
        organizedIndexes,
        nestedEntities,
    };
}

function organizeEntities(entities: ApiMessageEntity[]) {
    const organizedEntityIndexes: Set<number> = new Set();
    const organizedEntities: IOrganizedEntity[] = [];

    entities.forEach((entity, index) => {
        if (organizedEntityIndexes.has(index)) return;
      
        const organizedEntity = organizeEntity(entity, index, entities, organizedEntityIndexes);
        if (organizedEntity) {
            organizedEntity.organizedIndexes.forEach((organizedIndex) => {
                organizedEntityIndexes.add(organizedIndex);
            });
          
            organizedEntities.push(organizedEntity);
        }
    });

    return organizedEntities;
}

export function renderTextWithEntities(
    text: string,
    entities?: ApiMessageEntity[],
    highlight?: string,
    shouldRenderHqEmoji?: boolean,
    shouldRenderAsHtml?: boolean,
) {
    if (!entities || !entities.length) {
        return renderMessagePart(text, highlight, shouldRenderHqEmoji, shouldRenderAsHtml);
    }

    const result: TextPart[] = [];
    let deleteLineBreakAfterPre = false;

    const organizedEntities = organizeEntities(entities);
    
    function renderEntity(
        textPartStart: number,
        textPartEnd: number,
        organizedEntity: IOrganizedEntity,
        isLastEntity: boolean,
    ) {
        const renderResult: TextPart[] = [];
        const { entity, nestedEntities } = organizedEntity;
        const { offset, length, type } = entity;

        let textBefore = text.substring(textPartStart, offset);
        const textBeforeLength = textBefore.length;
        if (textBefore) {
            if (deleteLineBreakAfterPre && textBefore.length > 0 && textBefore[0] === "\n") {
                textBefore = textBefore.substr(1);
                deleteLineBreakAfterPre = false;
            }

            if (textBefore) {
                renderResult.push(...renderMessagePart(
                    textBefore, highlight, shouldRenderHqEmoji, shouldRenderAsHtml,
                ) as TextPart[]);
            }
        }

        const entityStartIndex = textPartStart + textBeforeLength;
        const entityEndIndex = entityStartIndex + length;

        let entityContent: TextPart = text.substring(offset, offset + length);
        const nestedEntityContent: TextPart[] = [];

        if (deleteLineBreakAfterPre && entityContent.length > 0 && entityContent[0] === "\n") {
            entityContent = entityContent.substr(1);
            deleteLineBreakAfterPre = false;
        }

        if (nestedEntities.length) {
            let nestedIndex = entityStartIndex;

            nestedEntities.forEach((nestedEntity, nestedEntityIndex) => {
                const {
                    renderResult: nestedResult,
                    entityEndIndex: nestedEntityEndIndex,
                } = renderEntity(
                    nestedIndex,
                    entityEndIndex,
                    nestedEntity,
                    nestedEntityIndex === nestedEntities.length - 1,
                );

                nestedEntityContent.push(...nestedResult);
                nestedIndex = nestedEntityEndIndex;
            });
        }

        const newEntity = shouldRenderAsHtml
            ? processEntityAsHtml(entity, entityContent, nestedEntityContent)
            : processEntity(entity, entityContent, nestedEntityContent);

        if (Array.isArray(newEntity)) renderResult.push(...newEntity);
        else renderResult.push(newEntity);

        if (isLastEntity && entityEndIndex < textPartEnd) {
            let textAfter = text.substring(entityEndIndex, textPartEnd);
            if (deleteLineBreakAfterPre && textAfter.length > 0 && textAfter[0] === "\n") {
                textAfter = textAfter.substring(1);
            }

            if (textAfter) {
                renderResult.push(...renderMessagePart(
                    textAfter, highlight, shouldRenderHqEmoji, shouldRenderAsHtml,
                ) as TextPart[]);
            }
        }

        return {
            renderResult,
            entityEndIndex,
        };
    }

    let index = 0;

    organizedEntities.forEach((entity, arrayIndex) => {
        const { renderResult, entityEndIndex } = renderEntity(
            index,
            text.length,
            entity,
            arrayIndex === organizedEntities.length - 1,
        );

        result.push(...renderResult);
        index = entityEndIndex;
    });

    return result;
}

function processEntity(
    entity: ApiMessageEntity,
    entityContent: TextPart,
    nestedEntityContent: TextPart[],
) {
    const entityText = typeof entityContent === "string" && entityContent;
    const renderedContent = nestedEntityContent.length ? nestedEntityContent : entityContent;

    if (!entityText) return renderMessagePart(renderedContent);
    let key = Math.floor(new Date().getTime() * Math.random());

    switch (entity.type) {
        case ApiMessageEntityTypes.Bold:
            return <strong key={key}>{renderMessagePart(renderedContent)}</strong>;
        case ApiMessageEntityTypes.Italic:
            return <em key={key}>{renderMessagePart(renderedContent)}</em>;
        case ApiMessageEntityTypes.Strike:
            return <del key={key}>{renderMessagePart(renderedContent)}</del>;
        case ApiMessageEntityTypes.TextUrl:
        case ApiMessageEntityTypes.Url:
            return (
                <a
                    className="message-entity-link"
                    href={getLinkUrl(entityText, entity)}
                    key={key}
                >
                    {renderMessagePart(renderedContent)}
                </a>
            );
        case ApiMessageEntityTypes.Underline:
            return <ins key={key}>{renderMessagePart(renderedContent)}</ins>;
        default:
            return renderMessagePart(renderedContent);
    }
}

function renderMessagePart(
    content: TextPart | TextPart[],
    highlight?: string,
    shouldRenderHqEmoji?: boolean,
    shouldRenderAsHtml?: boolean,
) {
    if (Array.isArray(content)) {
        const result: TextPart[] = [];

        content.forEach((c) => {
            result.push(...renderMessagePart(c, highlight, shouldRenderHqEmoji, shouldRenderAsHtml));
        });

        return result;
    }

    if (shouldRenderAsHtml) {
        return renderText(content, ["escape_html", "emoji_html", "br_html"]);
    }
    
    if (highlight) {
        return renderText(content, ["emoji", "br", "highlight"], { highlight });
    } else {
        return renderText(content, ["emoji", "br"]);
    }
}

function getLinkUrl(entityContent: string, entity: ApiMessageEntity) {
    const { type, url } = entity;
    return type === ApiMessageEntityTypes.TextUrl && url ? url : entityContent;
}

function processEntityAsHtml(
    entity: ApiMessageEntity,
    entityContent: TextPart,
    nestedEntityContent: TextPart[],
) {
    const rawEntityText = typeof entityContent === "string" && entityContent;

    const renderedContent = nestedEntityContent.length
        ? nestedEntityContent.join("")
        : renderText(entityContent, ["escape_html", "br_html"]).join("");

    if (!rawEntityText) return renderedContent;

    switch (entity.type) {
        case ApiMessageEntityTypes.Bold:
            return `<b>${renderedContent}</b>`;
        case ApiMessageEntityTypes.Italic:
            return `<i>${renderedContent}</i>`;
        case ApiMessageEntityTypes.Underline:
            return `<u>${renderedContent}</u>`;
        case ApiMessageEntityTypes.Url:
        case ApiMessageEntityTypes.TextUrl:
            return `<a
                class="message-entity-link"
                href=${getLinkUrl(rawEntityText, entity)}
                data-entity-type="${entity.type}"
                dir="auto"
            >${renderedContent}</a>`;
        default:
            return renderedContent;
    }
}
