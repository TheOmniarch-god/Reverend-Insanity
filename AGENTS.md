# Repository agent instructions

## Live-site publishing policy

The established live-site method is the public **Publish website backup** workflow in `TheOmniarch-god/TheOmniarch-god.github.io`. Read [`MEMORY.md`](MEMORY.md) for the owner-confirmed procedure and exact workflow link. Do not substitute Vercel, the retired private-repository publisher, or manual staging, and do not ask the owner which method to use.

Merge changes into the trusted private repository's `main` first. Then dispatch the public backup workflow on public `main`; it reads private `main`, validates and syncs the export to public `main`, and triggers a separate Pages deployment. Use the filename-based URL in `MEMORY.md`, not the numeric API workflow ID. Do not run the publisher against a feature branch or report publication complete before the Pages deployment and live-site check. If this session cannot dispatch Actions, give the owner the exact workflow link and state that `Run workflow` on public `main` is needed.

Never request or store publishing credentials in chat or source files.
