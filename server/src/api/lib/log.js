const ApiLog = {
    __internal: [],
    print: function print(...chunks) {
        const [ header, body ] = [ `>> [${this.getTime()}] [API]:`, chunks.join(" ") ];
        const fullLogString = [ header, body ].join(" ");

        this.__internal.push(fullLogString);
        return console.log(header, ...chunks);
    },

    getLog: function getLog() {
        return this.__internal;
    },
    getTime: function getTime(timestamp) {
        const date = timestamp ? new Date(timestamp) : new Date();
        const [ a, b, c, d ] = [ 
            String(date.getDate()).padStart(2, "0"), 
            String(date.getMonth()).padStart(2, "0"), 
            String(date.getSeconds()).padStart(2, "0"), 
            String(date.getMilliseconds()).padStart(3, "0")
        ];

        return `${a}.${b}.${date.getFullYear()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}:${c}.${d}`; 
    }
}

export default ApiLog;