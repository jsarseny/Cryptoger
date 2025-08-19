import path from "path";
import { CleanWebpackPlugin } from "clean-webpack-plugin";

export default (env = {}) => {
    return {
        mode: "production",
        entry: path.resolve("./server.js"),
        output: {
            filename: "[name].[contenthash].js",
            chunkFilename: "[id].[chunkhash].js",
            assetModuleFilename: "[name][ext]",
            path: path.resolve("./dist")
        },
        devServer: {
            host: "0.0.0.0",
            port: 4200
        },
        module: {
            rules: [
                {
                    test: /\.(woff(2)?|ico|ttf|eot|svg|png|jpg|tgs|json)(\?v=\d+\.\d+\.\d+)?$/,
                    exclude: /node_modules/,
                    type: "asset/resource"
                },
                {
                    test: /\.mp3$/,
                    include: path.resolve("./src"),
                    loader: "file-loader"
                }
            ]
        },
        plugins: [
            new CleanWebpackPlugin()
        ]
    }
}