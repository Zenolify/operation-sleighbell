# Working on Operation Sleighbell

- Read the README and your GitHub issue before editing. Use one feature branch per task and coordinate with the owner before changing a shared file.
- Verify the full route from `cat briefing.txt` through `ring` when changing the world or engine. Run `npm test` from the repository root.
- Keep the browser playable as a standalone static demo. Put optional race or generation code behind a separate entry point or integration that can be left disabled.
- Treat player commands as game input. Command handlers operate only on virtual rooms and files. Keep the existing text rendering for player commands and puzzle content.
- Keep world paths absolute and uppercase goal codes in `world/workshop.json`. When changing the fixture's puzzle, update the corresponding engine test.
