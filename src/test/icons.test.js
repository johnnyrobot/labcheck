// @vitest-environment node
import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

it.each([192, 512])('ships a square %i pixel PNG', size => {
  const icon = readFileSync(new URL(`../../public/pwa-${size}x${size}.png`, import.meta.url))
  expect(icon.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
  expect(icon.readUInt32BE(16)).toBe(size)
  expect(icon.readUInt32BE(20)).toBe(size)
})
