# Private GitHub desktop updates

Settings → Appearance → App updates shows the running app version, update status, automatic-update switch and manual check. Automatic checks run 15 seconds after startup and every four hours. New stable releases download automatically and install on normal application quit; Restart & install is available once downloaded and refuses while a studio task is active. Existing quit handling flushes notes and saves backups. Disabling automatic updates also disables installation on quit.

Uses electron-updater's private GitHub provider and NSIS package metadata/checksums. Downgrades and prereleases are disabled. Git for Windows retrieves the existing GitHub credential noninteractively; the token stays in process memory and is not written to studio records, source, update configuration or renderer state. Error messages are sanitized. GitHub account/repository access and network connectivity are required. If access fails, the installed app keeps working and Settings explains the failed check.

Production updates come from stable GitHub Releases in clyde-dsouza1/nightshift-studio, not unbuilt source commits. The release workflow validates and packages on relevant main-branch pushes or version tags. Increase package.json's version for each release; already-published versions are immutable in the publisher. Publish the installer, its blockmap and latest.yml together. Draft releases stay hidden until all artifacts upload. Local development and isolated smoke tests do not contact the update service.

The updater follows Electron/electron-builder's NSIS release workflow: https://www.electron.build/docs/features/auto-update/ . This does not add a signing certificate; release integrity uses the published package checksum and authenticated GitHub feed.
