# Leonida Companion

[Français](README.fr.md)

An independent, open-source, French-first interactive map companion for GTA VI. Choose your location on the map or by name, discover nearby points, filter by objective and number of markers, track your collections, compare reported in-game loot with your own observations, and organize a discovery circuit.

## Features
- Interactive HD atlas with pan, zoom and manual position.
- Essential highlights, detailed filters and personal progress.
- Source-aware loot estimates and measured earnings journal.
- Installable PWA; local browser storage, no account or telemetry.
- Community catalogue refresh with validation and rollback.
- French descriptions where editorial translations are available.

## Quick start

Download the repository ZIP from GitHub and extract it. Install Python 3.10 or newer. Double-click **start-windows.bat** on Windows, or run **python3 start.py** on macOS/Linux. The browser opens automatically. The first launch downloads the open community location catalogue; no API key is required. Without map tiles, a clearly labelled coordinate grid lets you try the filters, markers and personal tracking. To use an authorized HD map bundle, run `python start.py --tiles path/to/tile-bundle`.

## Local development

Requirements: Python 3.10+ and Node.js 20+ for tests. No API keys.

1. Obtain a compatible, lawfully usable tile bundle (see [data guide](docs/DATA.md)). No game images or tile packs are distributed here.
2. Generate the local catalogues:
   ```sh
   python preview/build_activity_catalog.py path/to/locations.json preview/activity-catalog.json
   python preview/build_landmark_catalog.py path/to/landmarks.json preview/landmark-catalog.json
   ```
3. Run:
   ```sh
   python preview/serve_private.py --tiles path/to/tile-bundle --port 18782 --auto-catalog
   ```
4. Open http://127.0.0.1:18782/ in a browser. Install via the browser menu if supported.

The local server binds to loopback. Mobile installation requires a properly secured HTTPS deployment. The app shell and previously loaded catalogues can work offline; map tiles currently require the local server. New deployed app versions are detected by a service worker and applied on the next launch or user-approved refresh. Catalogue refresh checks the licensed upstream every six hours while the server runs. It does not execute upstream code.

## Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md), [French contribution guide](CONTRIBUTING.fr.md), and [security policy](SECURITY.md). Submit corrections via issues and pull requests. Include sources, in-game conditions and confidence; do not submit account information, private footage or copyrighted assets.

## Limits

Community records are not independently verified. The exact match to the in-game map, completeness, rare item rankings and payouts are not guaranteed. Routes are indicative straight-line circuits, not road navigation. No automatic game capture or Xbox credentials are required.

## License and credits

Original project code: MIT. Adapted community data and translations: CC BY 4.0 with attribution. See [NOTICE.md](NOTICE.md). Grand Theft Auto, Rockstar Games and related game assets belong to their owners. Unofficial fan project; no affiliation or endorsement.
