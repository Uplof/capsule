# Capsule: Push tokens (Figma plugin)

Sends the Capsule Figma file's Variables to GitHub as a pull request, so a token change in Figma reaches the code.

## Install (once per computer, Figma desktop app)
1. Plugins > Development > Import plugin from manifest.
2. Pick `figma-plugin/manifest.json` from this repo.

## GitHub token (once)
GitHub > Settings > Developer settings > Fine-grained tokens > Generate new token.
- Repository access: only `Uplof/capsule`.
- Permissions: Contents = Read and write, Pull requests = Read and write.
Paste it into the plugin. It is saved in Figma on that computer only, never in the file.

## Use
1. Change variables in the Capsule Figma file (Primitives, Theme, Screen size).
2. Plugins > Development > Capsule: Push tokens.
3. Check changes: lists every changed, added and removed token, file by file.
4. Open pull request. The Check tokens action builds the CSS and tests AA contrast. Merge to release to npm.

## What it writes
`tokens/primitives.json`, `tokens/theme/light.json`, `tokens/screen/{desktop,compact,large,mobile}.json`.
Shadows are effect styles, not variables, so the plugin keeps them as they are in the files.

## Test
`node figma-plugin/test/test-merge.mjs` checks that a fresh export of the Figma file gives byte-identical files and that edits are detected.
