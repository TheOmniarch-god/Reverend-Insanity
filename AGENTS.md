# Repository agent instructions

## Live-site publishing policy

The live site must use only the public-runner fallback publisher: the **Publish website backup** workflow in `TheOmniarch-god/TheOmniarch-god.github.io`. The former private-repository publishing workflow is retired; do not restore or trigger it for live releases.

The fallback builds only the trusted private repository's `main` branch. Therefore, changes must first be merged into private `main`; then dispatch **Publish website backup** from the public repository's `main`. Do not run the fallback against a feature branch or report a release complete before its Pages deployment and live-site check. Confirm the workflow, public Pages deployment, and live site before reporting publication complete.

This route is the owner's chosen publishing path, not a guarantee that GitHub billing, Actions, token, or Pages restrictions will be bypassed. Never request or store publishing credentials in chat or in source files.
