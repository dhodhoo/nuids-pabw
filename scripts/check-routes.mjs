// Cek cepat: pastikan setiap path route hanya dipakai satu modul.
// Dipanggil otomatis oleh `npm run build`.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const modulesDir = 'src/modules'
const folders = readdirSync(modulesDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

const seen = new Map()
let failed = false

for (const folder of folders) {
  const file = join(modulesDir, folder, 'routes.tsx')
  if (!existsSync(file)) {
    console.error(`[routes] ${folder}: routes.tsx tidak ditemukan`)
    failed = true
    continue
  }

  const source = readFileSync(file, 'utf8')
  const paths = [...source.matchAll(/path:\s*['"]([^'"]+)['"]/g)].map((match) => match[1])

  if (paths.length === 0) {
    console.warn(`[routes] ${folder}: belum ada route`)
  }

  for (const path of paths) {
    if (path === '/' || path === '*') {
      console.error(`[routes] ${folder}: path "${path}" milik App.tsx, jangan ditulis di modul`)
      failed = true
      continue
    }
    if (seen.has(path)) {
      console.error(`[routes] DUPLIKAT "${path}": dipakai ${seen.get(path)} dan ${folder}`)
      failed = true
    } else {
      seen.set(path, folder)
    }
  }
}

if (failed) {
  process.exit(1)
}

console.log(`[routes] OK: ${seen.size} route unik di ${folders.length} modul`)
