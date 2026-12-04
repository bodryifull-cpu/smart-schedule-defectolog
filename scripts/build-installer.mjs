// Сборка Windows-установщиков. Промежуточные файлы пишутся во временную папку
// (на диске D: антивирус блокирует переименование при распаковке Electron),
// готовые .exe копируются в ./release/.
import { execFileSync, execSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const args = process.argv.slice(2)
const validFlags = new Set(['--x64', '--ia32'])

if (
  args.some((arg) => !validFlags.has(arg)) ||
  (args.includes('--x64') && args.includes('--ia32'))
) {
  console.error('Использование: npm run dist:win -- [--x64 | --ia32]')
  process.exit(1)
}

const builderCli = path.join('node_modules', 'electron-builder', 'cli.js')
const outDir = path.join(os.tmpdir(), 'eb-release')
fs.rmSync(outDir, { recursive: true, force: true })

function buildInstaller(arch) {
  const cliArgs = [builderCli, '--win', `--${arch}`]
  // Для ia32 поддерживаем Windows 7: Electron 23 прекратил её поддержку,
  // а Electron 44 удалил win32/ia32. Последняя подходящая линейка — Electron 22.
  if (arch === 'ia32') cliArgs.push('-c.electronVersion=22.3.27')
  cliArgs.push(`-c.directories.output=${outDir}`)
  execFileSync(process.execPath, cliArgs, { stdio: 'inherit' })
}

execSync('npm run build', { stdio: 'inherit' })

if (args.length === 0) {
  buildInstaller('x64')
  buildInstaller('ia32')
} else {
  buildInstaller(args[0].slice(2))
}

const setups = fs.readdirSync(outDir).filter((f) => f.endsWith('.exe') && f.includes('Setup'))
if (setups.length === 0) {
  console.error('Установщик не найден во временной папке')
  process.exit(1)
}
fs.mkdirSync('release', { recursive: true })
for (const f of setups) {
  fs.copyFileSync(path.join(outDir, f), path.join('release', f))
}
fs.rmSync(outDir, { recursive: true, force: true })
console.log('\nГотово. Установщики:')
for (const f of setups) console.log('  release\\' + f)
