const download = function(url: string, filename: string) {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    return link.click();
}

export default download;