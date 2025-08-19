import ID from "../../../utils/id";

export interface Attachment {
    id: string;
    blob: string;
    filename: string;
    size: number;
}

const createAttachment: (blob: File) => Attachment = function(blob) {
    return {
        id: ID(),
        blob: URL.createObjectURL(blob),
        filename: blob.name,
        size: blob.size
    }
}

export default createAttachment;