# Data / Données

Open GTA 6 Map publishes its licensed location data at https://fbritoferreira.github.io/gta6/data/locations.json. Obtain a local copy from the upstream URL. GTADB landmarks may be obtained from its documented data repository; verify the current license before importing. See NOTICE.md. Generated catalogues are local and ignored by Git.

The renderer uses a 0–1024 square atlas. At zoom z, each 256px tile covers 256 / 2^z atlas units, indices 0 through 4*2^z-1. A local bundle requires manifest.json with version 2, source, revision, style, packs (array of filenames level-Z-N.bin), and tiles mapping "Z/Z,Y,X.jpg" to [pack index, byte offset, byte count]. Each entry holds a complete JPEG tile. The packer `python preview/pack_tiles.py source-directory output-directory` accepts an existing licensed JPEG tile tree `Z/Z,Y,X.jpg`. Do not redistribute game artwork unless permitted. No tile source is automatically fetched.

Check calibration against actual in-game landmarks before combining coordinate systems. Data updates retain stable IDs, reject deletions, oversized updates and large coordinate shifts, and preserve a previous catalogue. Corrections needing ID removal or re-projection must be manually reviewed.

FR : récupérer uniquement des données et tuiles dont l'utilisation est autorisée. Le format est décrit ci-dessus. Les mises à jour automatiques sont limitées à la source de données ouverte ; les modifications de code et changements de coordonnées importants nécessitent une revue.
