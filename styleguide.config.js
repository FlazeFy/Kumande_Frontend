const path = require('path')

module.exports = {
  webpackConfig: {
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          loader: 'babel-loader'
        },
        {
          test: /\.css$/,
          use: ['style-loader', 'css-loader']
        },
        {
          test: /\.woff2$/,
          type: 'asset/resource'
        }
      ]
    }
  },
  components: 'src/atoms/*.js',
  require: [
    'bootstrap/dist/css/bootstrap.min.css',
    '@fortawesome/fontawesome-svg-core/styles.css',
    'react-toastify/dist/ReactToastify.css',
    path.join(__dirname, 'src/design_token/styles/fonts.css'),
    path.join(__dirname, 'src/design_token/styles/global.css'),
    path.join(__dirname, 'src/design_token/styles/button.css'),
    path.join(__dirname, 'src/design_token/styles/typography.css'),
    path.join(__dirname, 'src/design_token/styles/container.css'),
    path.join(__dirname, 'src/design_token/styles/form.css'),
    path.join(__dirname, 'src/design_token/styles/loading.css'),
    path.join(__dirname, 'src/design_token/styles/table.css'),
    path.join(__dirname, 'src/design_token/styles/modal.css'),
    path.join(__dirname, 'src/design_token/styles/vendor.css'),
    path.join(__dirname, 'src/design_token/styles/bars.css'),
    path.join(__dirname, 'src/design_token/styles/dashboard.css'),
    path.join(__dirname, 'src/design_token/styles/schedule.css'),
    path.join(__dirname, 'src/design_token/styles/budget.css'),
    path.join(__dirname, 'src/design_token/styles/consume.css'),
    path.join(__dirname, 'src/design_token/styles/list.css'),
    path.join(__dirname, 'src/design_token/styles/profile.css'),
    path.join(__dirname, 'src/design_token/styles/haid.css'),
    path.join(__dirname, 'src/design_token/styles/smartdoc.css'),
    path.join(__dirname, 'src/design_token/styles/workout.css'),
    path.join(__dirname, 'src/design_token/styles/chat.css'),
    path.join(__dirname, 'src/design_token/styles/report.css'),
    path.join(__dirname, 'src/design_token/styles/assistant.css'),
  ],
}