import path from "node:path";
import HtmlWebpackPlugin from "html-webpack-plugin";

export default {
  entry: "./src/index.js",
  output: {
    filename: "main.js",
    path: path.resolve(import.meta.dirname, "dist"),
    clean: true,
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./src/template.html",
    }),
  ],
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.html$/i,
        use: ["html-loader"],
      },
      {
        test: /\.(png|svg|jpg|jpeg|gif)$/i,
        type: "asset/resource",
      },
      {
        test: /\.(woff2?|ttf|otf)$/i,
        type: "asset/resource",
      },
      {
        test: /\.(wav|mp3|ogg)$/i,
        type: "asset/resource",
      },
    ],
  },
   resolve: {
    alias: {
      toolkit: path.resolve("src/toolkit"),
      globals: path.resolve("src/globals.js"),
      satisfyMerger: path.resolve("src/satisfyMerger"),
    },
  },
};