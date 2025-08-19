import { ApiMessage } from "../../../api/types";
import { getDayStart } from "../../../utils/date";

export type senderGroup = ApiMessage[];
export type dateGroup = {
    startAt: number;
    senderGroups: senderGroup[];
}

export default function groupMessages(messages: ApiMessage[]) {
    if (!messages.length) return [];

    var currentSenderGroup: senderGroup = [];
    var currentDateGroup: dateGroup = {
        startAt: getDayStart(messages[0].time).getTime(),
        senderGroups: [ currentSenderGroup ]
    }
    var groups = [ currentDateGroup ];

    messages.forEach(function(currentMessage, index) {
        let previusMessage = messages[index - 1];
        let isNewDate = getDayStart(currentMessage.time).getTime() !== currentDateGroup.startAt;

        if (isNewDate) {
            currentSenderGroup = [];
            currentDateGroup = {
                startAt: getDayStart(currentMessage.time).getTime(),
                senderGroups: [ currentSenderGroup ]
            }

            groups.push(currentDateGroup);
        }

        if (
            previusMessage 
            && currentDateGroup.senderGroups.length >= 1
            && currentMessage.from !== previusMessage.from
        ) {
            currentSenderGroup = [];
            currentDateGroup.senderGroups.push(currentSenderGroup);
        }

        currentSenderGroup.push(currentMessage);
    });

    return groups;
}