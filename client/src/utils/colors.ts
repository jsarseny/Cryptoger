export const component2hex = function(c: string | number) {
    var hex = c.toString(16);
    return hex.length == 1 ? "0" + hex : hex;
}

export const parseCssRgb = function(rgb: string) {
    return rgb.replace(/(rgb\(|\))/ig, "").replace(/ /ig, "").split(",");
}

export const hex2rgb = function hexToRgb(hex: string, toArray?: boolean) {
    var result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);

    if (!result) return null;
    var parsedResult = {
        r: Number.parseInt(result[1], 16),
        g: Number.parseInt(result[2], 16),
        b: Number.parseInt(result[3], 16)
    }

    return toArray ? [ 
        parsedResult.r, 
        parsedResult.g, 
        parsedResult.b 
    ] : parsedResult
}
  
export const rgb2hex = function(
    r: string | number, 
    g?: string | number, 
    b?: string | number
) {
    if (
        ("string" === typeof r && !g && !b)
        || (typeof r === "string" && /rgb\(/.test(r))
    ) [ r, g, b ] = parseCssRgb(r);

    return "#" + ((1 << 24) + (Number(r) << 16) + (Number(g) << 8) + Number(b)).toString(16).slice(1);
}