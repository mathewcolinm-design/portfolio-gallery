import { defineConfig } from 'vite'
import { readFile } from 'node:fs/promises'
import { imageSizeFromFile } from 'image-size/fromFile'
import { parse } from 'yaml'

// Keep content editable in Markdown/YAML without shipping the parser to visitors.
export default defineConfig({
  plugins: [{
    name: 'portfolio-content',
    enforce: 'pre',
    async load(id) {
      const [file, query] = id.split('?')
      const params = new URLSearchParams(query)
      if (params.has('dimensions')) {
        const {width, height} = await imageSizeFromFile(file)
        return 'export default ' + JSON.stringify({width, height})
      }
      if (!params.has('portfolio')) return
      const source = (await readFile(file, 'utf8')).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
      const project = file.endsWith('.md')
      const parts = project && source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
      if (project && !parts) this.error('Place project details between two --- lines.')
      const meta = parse(parts ? parts[1] : source)
      if (!meta || typeof meta !== 'object' || Array.isArray(meta)) this.error('Expected a group of fields.')
      return 'export default ' + JSON.stringify(parts ? {meta, story:parts[2]} : meta)
    }
  }]
})
