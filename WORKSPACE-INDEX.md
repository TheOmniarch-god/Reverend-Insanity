# Workspace archive: index

This branch (`workspace-archive`) is a private archive of files moved out of the live workspace. It does not touch `main`, which is what the live site is built from.

Earlier archive content on this branch (from before this index was added): `README.md`, `docs/art_picks.md`, `docs/permission-requests.md`, `art-ids/` (ID maps), and `tools/` (conversion scripts).

Where to find things:

| Path on this branch | What it is |
|---|---|
| `archive/art-src/` | 54 art originals (.bin image files) used for the site art. Source for the cropped and webp versions in `assets/inline/` on `main`. |
| `archive/uploads/` | User-supplied images: Heavenly Palace 4K (Discord spotlight), the gold Omniarch logo ("THE OMNIARCH.jpeg"), and other reference images. |
| `archive/unselected-files/` | Unselected image options from earlier offers. |
| `archive/heaven-discord-icon.png` | Heaven Discord server icon, 2048 px. |
| `archive/heaven-discord-icon-1024.png` | Heaven Discord server icon, 1024 px. |
| `archive/reverend-insanity-folder/` | Old non-git copy of the Reverend-Insanity folder (DEPLOY.md and a Read folder). |

The site itself lives on `main`. Working copies of the site's assets are in `assets/inline/` on `main`. Do not add art originals to `main`; the repo is private, but `main` drives the public site.

How to get a file back: `git fetch origin workspace-archive`, then `git checkout origin/workspace-archive -- archive/<path>`.
