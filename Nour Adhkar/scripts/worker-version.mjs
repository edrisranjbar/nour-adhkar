import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const worker = readFileSync(new URL('../dist/sw.js', import.meta.url))
const version = createHash('sha256').update(worker).digest('hex').slice(0, 20)
writeFileSync(new URL('../dist/worker-version.json', import.meta.url), JSON.stringify({ version }))
