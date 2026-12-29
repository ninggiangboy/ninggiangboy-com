// Builds the static site into public/ from projects.json and src/.
// public/ is generated: edit the sources, not the files in it.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

process.chdir(import.meta.dirname)

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }
const escape = (text) => text.replace(/[&<>"]/g, (char) => entities[char])
const link = (href, text, extra = '') =>
  `<a href="${escape(href)}" target="_blank" rel="noreferrer"${extra}>${escape(text)}</a>`

// "name", "url" and "description" are required; "source" and "stack" are optional.
function render(project, index) {
  for (const key of ['name', 'url', 'description']) {
    if (!project[key]) throw new Error(`projects.json: entry ${index + 1} is missing "${key}"`)
  }
  const { name, url, description, source, stack = [] } = project
  const meta = [
    stack.length > 0 && `<span>${escape(stack.join(' · '))}</span>`,
    source && link(source, 'source', ` aria-label="${escape(name)} source code"`),
  ].filter(Boolean)

  return [
    '        <article>',
    `          <h3>${link(url, name)}</h3>`,
    `          <p>${escape(description)}</p>`,
    meta.length > 0 && `          <p class="meta">${meta.join(' ')}</p>`,
    '        </article>',
  ].filter(Boolean).join('\n')
}

const projects = JSON.parse(readFileSync('projects.json', 'utf8'))
const template = readFileSync('src/template.html', 'utf8')
const html = template.replace('<!-- projects -->', () => projects.map(render).join('\n'))

rmSync('public', { recursive: true, force: true })
mkdirSync('public')
writeFileSync('public/index.html', html)
for (const file of ['style.css', 'effects.js']) cpSync(`src/${file}`, `public/${file}`)
console.log(`Built public/ with ${projects.length} project(s)`)
