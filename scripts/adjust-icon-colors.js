import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

// The icon theme has no separate icons for light and dark color themes,
// so icon colors need enough contrast on both.
const colorOverrides = [
  {
    icon: 'file_type_markdown.svg',
    from: '#755838',
    to: '#b08553',
  },
]

export const adjustIconColors = async (iconsPath) => {
  for (const { icon, from, to } of colorOverrides) {
    const iconPath = join(iconsPath, icon)
    const content = await readFile(iconPath, 'utf8')
    if (!content.includes(from)) {
      throw new Error(`expected ${icon} to contain color ${from}`)
    }
    await writeFile(iconPath, content.replaceAll(from, to))
  }
}
