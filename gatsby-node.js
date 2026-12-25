// The usecases only work inside their page. As a route they would crash the build and skip the token check of the page layout
exports.onCreatePage = ({ page, actions }) => {
    if(page.path.includes('/usecases/')){
        actions.deletePage(page)
    }
}

// Firebase and the charts run in the browser only, they break the HTML render as soon as they are imported
exports.onCreateWebpackConfig = ({ stage, loaders, actions }) => {
    if(stage === 'build-html' || stage === 'develop-html'){
        actions.setWebpackConfig({
            module: {
                rules: [
                    { test: /node_modules[\\/](@?firebase|(react-)?apexcharts)[\\/]|src[\\/]modules[\\/]firebase[\\/]/, use: loaders.null() }
                ]
            }
        })
    }
}
