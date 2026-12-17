import { mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'

mkdirSync('public', { recursive: true })
const name = 'orders-starter.zip'
rmSync(`public/${name}`, { force: true })
execFileSync('zip', ['-Xqr', `../public/${name}`, 'README.md', 'pom.xml', 'src', '-x', '*/.DS_Store'], { cwd: 'starter' })
