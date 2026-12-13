import { describe, expect, it } from 'vitest'

import fs from 'node:fs/promises'

import { cloneRepository } from './git.js'

describe('Git', () => {
  it('clone repository', async () => {
    const dir = await cloneRepository(
      'https://github.com/harryzcy/boring-repos',
      'boring-repos'
    )

    expect(dir).toContain('boring-repos')

    const exists = await fs
      .access(dir)
      .then(() => true)
      .catch(() => false)

    expect(exists).toBe(true)

    await fs.rm(dir, { force: true, recursive: true })
  })
})
