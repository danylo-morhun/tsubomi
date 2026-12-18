// Blocks commits that would publish server details or private course details.
// Built-in rules: IPv4 addresses. Extra patterns come from `.public-guard`
// (one case-insensitive regex per line, kept out of git), so the patterns themselves stay private.
import { existsSync, readFileSync } from 'node:fs'

const files = process.argv.slice(2).filter(file => existsSync(file) && file !== '.public-guard')

const rules = [
  { name: 'IPv4 address', re: /\b(?!127\.0\.0\.1\b|0\.0\.0\.0\b)(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}\b/ },
]

if (existsSync('.public-guard')) {
  for (const line of readFileSync('.public-guard', 'utf8').split('\n')) {
    const pattern = line.trim()
    if (pattern && !pattern.startsWith('#')) rules.push({ name: 'private pattern', re: new RegExp(pattern, 'iu') })
  }
}

const hits = []
for (const file of files) {
  if (/\.(png|ico|jpg|jpeg|webp|woff2?)$/.test(file)) continue
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((text, index) => {
    for (const rule of rules) {
      if (rule.re.test(text)) hits.push(`${file}:${index + 1}: ${rule.name}`)
    }
  })
}

if (hits.length) {
  console.error('Public guard: these lines look private. Remove them or keep the file out of git.')
  for (const hit of hits) console.error(`  ${hit}`)
  process.exit(1)
}
