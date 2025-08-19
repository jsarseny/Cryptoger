type OwnProps = (
    object: object,
    fields: string[],
    options?: {
        onMiss: () => void,
        onCorrect: () => void
    }
) => boolean | void;

const requiredFields: OwnProps = function requiredFields(
    object, 
    fields, 
    options
) {
    var isMissed: boolean = false;
    fields.forEach(function(field: string) {
        if (isMissed) return true;
        // @ts-ignore
        const currentField = object[field]
        if (
            currentField !== void 0
            && currentField !== null
            && !Number.isNaN(currentField)
        ) return true;

        return isMissed = true;
    });

    if (!(options?.onMiss instanceof Function) && !(options?.onCorrect instanceof Function)) return !isMissed;
    return isMissed ? (options?.onMiss || new Function())() : (options?.onCorrect || new Function())()
}

export default requiredFields;