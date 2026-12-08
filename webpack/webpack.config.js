const path = require('path');
const webpack = require('webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const pkg = require('../package.json');

const DEFAULT_API_URL = {
  development: 'http://localhost:3000',
  production: 'https://bauhaus-srv.vercel.app',
};

module.exports = ({ env }) => {
  const isProduction = env === 'production';
  return {
    mode: isProduction ? 'production' : 'development',
    devtool: isProduction ? 'hidden-source-map' : 'inline-source-map',
    entry: { app: path.resolve(__dirname, '..', 'src/index.tsx') },
    output: {
      path: path.resolve(__dirname, '..', 'dist'),
      filename: 'bundle.[name].[contenthash].js',
    },
    module: {
      rules: [
        { test: /\.(j|t)sx?$/, exclude: /node_modules/, loader: 'babel-loader' },
        { test: /\.css$/, use: ['style-loader', 'css-loader'] },
      ],
    },
    plugins: [
      new CopyWebpackPlugin({ patterns: [{ from: path.resolve(__dirname, '..', 'public') }] }),
      new HtmlWebpackPlugin({ template: path.resolve(__dirname, '..', 'template/index.html') }),
      new webpack.DefinePlugin({
        'process.env.APP_VERSION': JSON.stringify(pkg.version),
        'process.env.API_URL': JSON.stringify(process.env.BAUHAUS_SRV_URL || DEFAULT_API_URL[env]),
      }),
    ],
    resolve: { extensions: ['.js', '.ts', '.tsx'] },
    devServer: {
      static: { directory: path.join(__dirname, '..', 'public') },
      port: 8888,
      hot: true,
      open: true,
      historyApiFallback: true,
    },
  };
};
