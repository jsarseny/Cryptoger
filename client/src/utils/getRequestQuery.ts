const getRequestQuery: (query?: string) => {
    [ key: string ]:  string
} = function(query) {
    return (query || window
    .location
    .search)
    .replace("?", "")
    .split("&")
    .reduce(function(p: object, e: string){
        var a = e.split("=");
        // @ts-ignore
        p[decodeURIComponent(a[0])] = decodeURIComponent(a[1]);
        return p;
    }, {});
}

export default getRequestQuery;