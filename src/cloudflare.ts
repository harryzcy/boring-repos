import Cloudflare from 'cloudflare'
import type { Octokit } from 'octokit'
import fs from 'node:fs'

import { cloneRepository, runCommand } from './git.js'
import { NODE_VERSION } from './dependencies.js'
import { getRepository } from './github.js'

const cloudflare = new Cloudflare()

export const getCloudflareAccountID = () => {
  // oxlint-disable-next-line typescript/strict-boolean-expressions
  if (!process.env.CLOUDFLARE_ACCOUNT_ID) {
    throw new Error('CLOUDFLARE_ACCOUNT_ID is not set')
  }
  return process.env.CLOUDFLARE_ACCOUNT_ID
}

export const updateNodeVersion = async (accountID: string) => {
  const projects = ['harryzcy-github-io']
  for (const project of projects) {
    await cloudflare.pages.projects.edit(project, {
      account_id: accountID,
      deployment_configs: {
        preview: {
          env_vars: {
            NODE_VERSION: {
              type: 'plain_text',
              value: NODE_VERSION
            }
          }
        },
        production: {
          env_vars: {
            NODE_VERSION: {
              type: 'plain_text',
              value: NODE_VERSION
            }
          }
        }
      }
    })
  }
}

export const deployServerlessRegistry = async (
  octokit: Octokit,
  accountID: string,
  apiToken: string
) => {
  const result = await getRepository(octokit, 'harryzcy', 'serverless-registry')
  if (!result.success) {
    throw new Error(
      `Failed to get serverless-registry repository: ${result.status.toString()}`
    )
  }

  const repoDir = await cloneRepository(result.data.clone_url, result.data.name)

  const wranglerConfig = await fs.promises.readFile(
    `config/serverless-registry.toml`,
    'utf8'
  )
  await fs.promises.writeFile(`${repoDir}/wrangler.toml`, wranglerConfig)

  // The cloned repo's packages run here, so pass only what they need
  const env = {
    CI: process.env.CI,
    HOME: process.env.HOME,
    PATH: process.env.PATH
  }

  await runCommand(`npm install`, {
    env,
    workingDir: repoDir
  })

  await runCommand(`npx wrangler deploy --env production`, {
    env: {
      ...env,
      CLOUDFLARE_ACCOUNT_ID: accountID,
      CLOUDFLARE_API_TOKEN: apiToken
    },
    workingDir: repoDir
  })
}
