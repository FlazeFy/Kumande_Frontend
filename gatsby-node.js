const fs = require('fs')
const path = require('path')

// The poses of the mascot that are drawn. The pages only ask for these files, and use the built-in drawing for the rest
const getMascotPoses = () => ['idle', 'talking', 'thinking', 'happy', 'waving'].filter(pose => 
    fs.existsSync(path.join(__dirname, `static/images/mascot/kuma-${pose}.png`))
)

// The usecases only work inside their page. As a route they would crash the build and skip the token check of the page layout
exports.onCreatePage = ({ page, actions }) => {
    if(page.path.includes('/usecases/')){
        actions.deletePage(page)
    }
}

// Firebase and the charts run in the browser only, they break the HTML render as soon as they are imported
exports.onCreateWebpackConfig = ({ stage, loaders, plugins, actions }) => {
    actions.setWebpackConfig({
        plugins: [plugins.define({ __MASCOT_POSES__: JSON.stringify(getMascotPoses()) })]
    })

    if(stage === 'build-html' || stage === 'develop-html'){
        actions.setWebpackConfig({
            // vfile, a part of the markdown package, asks for node:path here, and this version of webpack doesn't know that. Its files for the browser work too
            plugins: [plugins.normalModuleReplacement(/^#min(path|proc|url)$/, resource => { resource.request = `./${resource.request.slice(1)}.browser.js` })],
            module: {
                rules: [
                    { test: /node_modules[\\/](@?firebase|(react-)?apexcharts)[\\/]|src[\\/]modules[\\/]firebase[\\/]/, use: loaders.null() }
                ]
            }
        })
    }
}
