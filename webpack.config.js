const path = require('path');

module.exports = {
  entry: './eventmanager/frontend/src/index.js',
  output: {
    path: path.resolve(__dirname, './eventmanager/frontend/static/frontend'),
    filename: 'main.js',
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
        },
      },
    ],
  },
};
