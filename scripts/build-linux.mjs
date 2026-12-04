// Сборка пакетов для Astra Linux (DEB) и РЕД ОС (RPM).
import { execFileSync, execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2)
const targets = args.filter((arg) => !arg.startsWith('--'))
const validTargets = new Set(['deb', 'rpm'])
const validFlags = new Set(['--x64', '--arm64'])

if (
  targets.some((target) => !validTargets.has(target)) ||
  args.some((arg) => arg.startsWith('--') && !validFlags.has(arg)) ||
  (args.includes('--x64') && args.includes('--arm64'))
) {
  console.error('Использование: npm run dist:linux -- [deb] [rpm] [--x64 | --arm64]')
  process.exit(1)
}

const arch = args.includes('--arm64') ? 'arm64' : 'x64'
const builderCli = path.join('node_modules', 'electron-builder', 'cli.js')
const outputDir = path.join('release', 'linux-build')

function copyPackages() {
  const packages = fs.readdirSync(outputDir).filter((file) => /\.(deb|rpm)$/.test(file))
  for (const file of packages) {
    fs.copyFileSync(path.join(outputDir, file), path.join('release', file))
    console.log(`release/${file}`)
  }
}

if (process.platform === 'win32') {
  try {
    execFileSync('docker', ['info'], { stdio: 'ignore' })
  } catch {
    console.error('Для сборки DEB/RPM на Windows запустите Docker Desktop или выполните команду в Linux.')
    process.exit(1)
  }

  const forwardedArgs = args.length > 0 ? ` -- ${args.join(' ')}` : ''
  execFileSync(
    'docker',
    [
      'run', '--rm', '--user', 'root',
      '--platform', arch === 'arm64' ? 'linux/arm64' : 'linux/amd64',
      '--volume', `${path.resolve('.')}:/project`,
      '--volume', '/project/node_modules',
      '--workdir', '/project',
      'electronuserland/builder:22',
      'bash', '-lc', `npm ci && npm run dist:linux${forwardedArgs}`
    ],
    { stdio: 'inherit', env: { ...process.env, MSYS_NO_PATHCONV: '1' } }
  )
  process.exit(0)
}

execSync('npm run build', { stdio: 'inherit' })
execFileSync(
  process.execPath,
  [
    builderCli,
    '--linux',
    ...(targets.length > 0 ? targets : ['deb', 'rpm']),
    `--${arch}`,
    '--publish',
    'never',
    `-c.directories.output=${outputDir}`
  ],
  { stdio: 'inherit' }
)
copyPackages()
