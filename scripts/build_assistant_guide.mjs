// Writes the built-in guide of the mascot to static/assistant_guide.json, the file the page uses when the API fails.
// Pass a path to write a copy too, like the one the seeder of Kumande_API reads
import { writeFileSync } from 'node:fs'
import defaultGuide from '../src/modules/assistant/default_guide.js'

const targets = [new URL('../static/assistant_guide.json', import.meta.url), ...process.argv.slice(2)]

targets.forEach(target => {
    writeFileSync(target, `${JSON.stringify(defaultGuide, null, 2)}\n`)
    console.log(`${defaultGuide.length} rows written to ${target.pathname ?? target}`)
})
