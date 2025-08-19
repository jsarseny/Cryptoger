import Storage from "../utils/storage";

export type LangFn = (strL: string) => string;

type LangList = {
    [key: string]: string;
}
type LangPluralList = {
    [key: string]: string[];
}

var Lang: LangList;
var LangPlural: LangPluralList;

export const loadLang = () => {
    return new Promise(async resolve => {
        var code = Storage.get().settings.lang;
        var module = await import(`../../public/local/${code}`);

        Lang = module.default;
        LangPlural = module.plural;

        console.log(`Lang pack loaded: ${code}`);

        return resolve(module);
    });
}

const useLang = () => {
    const langFn: LangFn = (id: string) => {
        if (!Lang) return id;

        return Lang[id];
    };

    return langFn;
}

export const useLangPlural = () => {
    return (id: keyof typeof LangPlural) => {
        return LangPlural[id];
    }
}

export default useLang;