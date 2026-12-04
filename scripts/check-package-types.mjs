import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const require = createRequire(import.meta.url)
const tsc = require.resolve('typescript/bin/tsc')
const vueVersion = require('vue/package.json').version
const consumer = mkdtempSync(join(tmpdir(), 'ui-package-types-'))

const esm = `import { UidButton, firstFree } from '@dskripchenko/ui'
import { Menu } from '@dskripchenko/ui/icons'
import { parsePlaylist } from '@dskripchenko/ui/hls'
import { primitives } from '@dskripchenko/ui/tokens'
`
const commonjs = `import ui = require('@dskripchenko/ui')
import icons = require('@dskripchenko/ui/icons')
import hls = require('@dskripchenko/ui/hls')
import tokens = require('@dskripchenko/ui/tokens')
const { UidButton, firstFree } = ui
const { Menu } = icons
const { parsePlaylist } = hls
const { primitives } = tokens
`
const assertions = `import type { UidButtonProps } from '@dskripchenko/ui'
export const props: UidButtonProps = { disabled: true }
export const time: number | null = firstFree([], { from: 0, to: 60, duration: 10 })
// @ts-expect-error A Vue component must retain its type.
export const button: symbol = UidButton
// @ts-expect-error This function must retain its type.
export const busyStrip: symbol = firstFree
// @ts-expect-error The icons entry must retain its types.
export const icon: symbol = Menu
// @ts-expect-error The HLS entry must retain its types.
export const playlist: symbol = parsePlaylist
// @ts-expect-error The tokens entry must retain its types.
export const designTokens: symbol = primitives
`

try {
  execFileSync('npm', ['pack', '--ignore-scripts', '--pack-destination', consumer, '--silent'], { cwd: root })
  const tarball = readdirSync(consumer).find((name) => name.endsWith('.tgz'))
  if (!tarball) throw new Error('npm pack did not produce a tarball')

  writeFileSync(join(consumer, 'package.json'), '{}\n')
  execFileSync('npm', [
    'install', '--no-package-lock', '--ignore-scripts', '--no-audit', '--no-fund',
    `./${tarball}`, `vue@${vueVersion}`,
  ], { cwd: consumer, stdio: 'inherit' })

  writeFileSync(join(consumer, 'esm.mts'), esm + assertions)
  writeFileSync(join(consumer, 'commonjs.cts'), commonjs + assertions)

  for (const [module, resolution, ...files] of [
    ['esnext', 'bundler', 'esm.mts'],
    ['node16', 'node16', 'esm.mts', 'commonjs.cts'],
    ['nodenext', 'nodenext', 'esm.mts', 'commonjs.cts'],
  ]) {
    execFileSync(process.execPath, [
      tsc, '--noEmit', '--strict', '--skipLibCheck', 'false', '--module', module,
      '--moduleResolution', resolution, ...files,
    ], { cwd: consumer, stdio: 'inherit' })
    console.log(`Package declarations: ${resolution} OK`)
  }
} finally {
  rmSync(consumer, { recursive: true, force: true })
}
