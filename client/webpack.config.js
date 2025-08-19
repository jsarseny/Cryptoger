import path from "path";

import HtmlWebpackPlugin from "html-webpack-plugin";
import MiniCssExtractPlugin from "mini-css-extract-plugin";
import {CleanWebpackPlugin} from "clean-webpack-plugin";

export default (env = {}) => {
    return {
        mode: "production",
        target: "web",
        entry: [ "@babel/polyfill", path.resolve("./src/index.tsx") ],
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
        resolve: {
            extensions: [ ".js", ".ts", ".tsx" ]
        },
        module: {
            rules: [
                {
                    test: /\.(ts|tsx|js)$/,
                    exclude: /node_modules/,
                    loader: "babel-loader"
                },
                {
                    test: /\.css$/,
                    use: [
                        MiniCssExtractPlugin.loader,
                        "css-loader",
                        "postcss-loader"
                    ]
                },
                {
                    test: /\.scss$/,
                    use: [
                        MiniCssExtractPlugin.loader,
                        "css-loader",
                        //"postcss-loader",
                        "sass-loader"
                    ]
                },
                {
                    test: /\.(woff(2)?|ico|ttf|eot|svg|png|jpg|json)(\?v=\d+\.\d+\.\d+)?$/,
                    exclude: /node_modules|JSEncrypt/,
                    type: "asset/resource"
                },
                {
                    test: /\.mp3$/,
                    include: path.resolve("./src"),
                    loader: "file-loader",
                    options: {
                        name: '[name].[ext]',
                    }
                },
            ]
        },
        
        plugins: [
            new HtmlWebpackPlugin({
                template: path.resolve("./public/index.html")
            }),
            new CopyWebpackPlugin({
                patterns: [
                    { from: "public/img-apple-64", to: "img-apple-64" },
                ],
            }),
            new MiniCssExtractPlugin({
                filename: "[name].[contenthash].css",
                chunkFilename: "[name].[chunkhash].css",
                ignoreOrder: true,
            }),
            new CleanWebpackPlugin()
        ], 

        ...(env.sourceMap && {
            devtool: "source-map",
        })
    }
}