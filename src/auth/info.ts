// oxlint-disable typescript/strict-boolean-expressions
import fs from 'node:fs'

export function getUsername(): string {
  if (!process.env.GITHUB_USERNAME) {
    throw new Error('GITHUB_USERNAME is not set')
  }
  return process.env.GITHUB_USERNAME
}

export function getClientID(): string {
  if (!process.env.CLIENT_ID) {
    throw new Error('CLIENT_ID is not set')
  }
  return process.env.CLIENT_ID
}

export async function getPrivateKey(): Promise<string> {
  if (process.env.PRIVATE_KEY) {
    return process.env.PRIVATE_KEY
  }

  if (process.env.PRIVATE_KEY_FILE) {
    const buffer = await fs.promises.readFile(process.env.PRIVATE_KEY_FILE)
    return buffer.toString()
  }

  throw new Error('either PRIVATE_KEY or PRIVATE_KEY_FILE must be set')
}
