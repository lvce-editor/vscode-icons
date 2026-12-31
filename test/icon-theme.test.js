import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'

const iconThemeUrl = new URL('../icon-theme.json', import.meta.url)

test('maps Zig files to the Zig icon', async () => {
  const iconTheme = JSON.parse(await readFile(iconThemeUrl, 'utf8'))
  const iconId = iconTheme.fileExtensions.zig
  const iconPath = iconTheme.iconDefinitions[iconId]

  assert.equal(iconId, '_f_zig')
  assert.equal(iconPath, '/icons/file_type_zig.svg')
  await assert.doesNotReject(readFile(new URL(`..${iconPath}`, import.meta.url)))
})

for (const [fileName, iconType] of [
  ['Dockerfile', 'docker'],
  ['.env.sample', 'dotenv'],
]) {
  test(`maps ${fileName} to the ${iconType} icon without language contributions`, async () => {
    const iconTheme = JSON.parse(await readFile(iconThemeUrl, 'utf8'))
    const iconId = iconTheme.fileNames[fileName.toLowerCase()]
    const iconPath = iconTheme.iconDefinitions[iconId]

    assert.equal(iconId, `_f_${iconType}`)
    assert.equal(iconPath, `/icons/file_type_${iconType}.svg`)
    await assert.doesNotReject(readFile(new URL(`..${iconPath}`, import.meta.url)))
  })
}

const getLuminance = (color) => {
  const [red, green, blue] = [1, 3, 5].map((index) => {
    const channel = Number.parseInt(color.slice(index, index + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const getContrast = (colorA, colorB) => {
  const luminanceA = getLuminance(colorA)
  const luminanceB = getLuminance(colorB)
  return (Math.max(luminanceA, luminanceB) + 0.05) / (Math.min(luminanceA, luminanceB) + 0.05)
}

for (const [themeName, background] of [
  ['dark', '#282e2f'],
  ['light', '#f8f9fa'],
]) {
  test(`markdown icon is visible in ${themeName} themes`, async () => {
    const iconTheme = JSON.parse(await readFile(iconThemeUrl, 'utf8'))
    const iconPath = iconTheme.iconDefinitions[iconTheme.languageIds.markdown]
    const icon = await readFile(new URL(`..${iconPath}`, import.meta.url), 'utf8')
    const colors = icon.match(/#[\da-f]{6}\b/gi) || []

    assert.notEqual(colors.length, 0)
    for (const color of colors) {
      const contrast = getContrast(color, background)
      assert.ok(contrast >= 3, `expected contrast of ${color} on ${background} to be at least 3 but was ${contrast.toFixed(2)}`)
    }
  })
}
