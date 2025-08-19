export default function requiredFields(
    object = {}, 
    fields = [], 
    options = {}
) {
    var isMissed = false;
    fields.forEach(function(field) {
        if (isMissed) return true;
        if (
            object[field] !== void 0
            && object[field] !== null
            && !Number.isNaN(object[fields])
        ) return true;

        return isMissed = true;
    });

    if (!(options.onMiss instanceof Function) && !(options.onCorrect instanceof Function)) return !isMissed;
    return isMissed ? (options.onMiss || new Function())() : (options.onCorrect || new Function())();
}