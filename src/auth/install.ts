import { App } from 'octokit'
import type { Octokit } from 'octokit'

import { getClientID, getPrivateKey, getUsername } from './info.js'

export const getAuthenticatedApp = async () => {
  const privateKey = await getPrivateKey()

  // GitHub accepts the client ID wherever the app ID was required
  const app = new App({ appId: getClientID(), privateKey })

  // Throws a RequestError if the app credentials are not valid
  await app.octokit.rest.apps.getAuthenticated()

  return app
}

export const getInstallationOctokit = async (app: App) => {
  const username = getUsername()
  const { data } = await app.octokit.request(
    'GET /users/{username}/installation',
    {
      username
    }
  )
  return {
    installationId: data.id,
    octokit: await app.getInstallationOctokit(data.id)
  }
}

export const getAccessToken = async (
  octokit: Octokit,
  installationId: number
) => {
  const { data } = await octokit.request(
    'POST /app/installations/{installation_id}/access_tokens',
    {
      installation_id: installationId
    }
  )
  return data.token
}
