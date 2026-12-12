# Pushing a v* tag publishes a release built from whatever commit it points
# to, so only admins may create, move or delete one. A token with push
# access, such as an app or Actions token, cannot.
resource "github_repository_ruleset" "release_tags" {
  for_each = local.repos

  repository  = each.key
  name        = "release-tags"
  target      = "tag"
  enforcement = "active"

  conditions {
    ref_name {
      include = ["refs/tags/v*"]
      exclude = []
    }
  }

  rules {
    creation = true
    update   = true
    deletion = true
  }

  bypass_actors {
    actor_id    = 5 # the repository admin role
    actor_type  = "RepositoryRole"
    bypass_mode = "always"
  }
}

# The provider POSTs unconditionally and ruleset names are unique per repo, so
# an existing ruleset must be adopted. No data source lists rulesets.
data "github_rest_api" "rulesets" {
  for_each = local.repos
  endpoint = "repos/harryzcy/${each.key}/rulesets"
}

locals {
  existing_release_tags = {
    for repo, response in data.github_rest_api.rulesets : repo => one([
      for ruleset in jsondecode(response.body) : ruleset.id if ruleset.name == "release-tags"
    ])
  }
}

import {
  for_each = { for repo, id in local.existing_release_tags : repo => id if id != null }
  to       = github_repository_ruleset.release_tags[each.key]
  id       = "${each.key}:${each.value}"
}
