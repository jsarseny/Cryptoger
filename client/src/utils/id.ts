const ID: () => string = function() {
    return (+new Date * Math.random()).toString().replace(".", "ID");
}

export default ID;