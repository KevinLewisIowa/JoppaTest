# Claude Code Instructions

- This is the Joppa Angular frontend. Its Windows checkout is available in WSL at `/mnt/c/Users/wilso/source/repos/Joppa/JoppaTest`.
- The canonical Rails API checkout is `/home/wilso/JoppaRailsAPI` in WSL Ubuntu 22.04. Make backend changes and run Rails commands in that checkout, not the duplicate Windows checkout at `/mnt/c/Users/wilso/source/repos/Joppa/JoppaRailsAPI`.
- Windows-installed Node, npm, and `node_modules` are not reliably compatible with Linux. Do not run WSL `npm install` in this shared `/mnt/c` checkout; use Windows Node/npm for frontend commands or a separate Linux-side frontend checkout.
- Before writing test data, inspect the existing setup and verify the frontend targets the `joppa-api-test` Heroku app. Never target production, expose credentials, or perform destructive/irreversible data changes without explicit approval.
- Do not push or deploy changes unless explicitly asked. Preserve existing uncommitted changes in either checkout.
