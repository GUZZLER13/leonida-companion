# Photo coverage and rights

The pinned community source contains 5,838 records. 1,470 have a nonempty screenshot association. The association is a review lead, not evidence of image availability, exact identity or permission to republish.

Generate a private review queue with `python ops/audit_media.py locations.json media-review.json`. The queue stores source-reported paths and stable IDs, not images; it makes no network calls. Keep the output outside the public build.

Source: https://github.com/fbritoferreira/gta6 (data under CC BY 4.0; disclaimer reserves rights of owners of game art and screenshots). Rockstar policy: https://support.rockstargames.com/articles/7bNaeoMFTV0iUDGhStTXvz/policy-on-posting-copyrighted-rockstar-games-material . Its fan footage policy is not blanket permission to redistribute an image database. Review rights for the planned use, and when necessary request permission through the published licensing contact.

Next: authorized photo manifest per stable ID, explicit attribution, exact media verification, locally hosted optimized thumbnails, spoiler visibility, safe fallback and independent image/description coverage metrics. No third-party hotlinks or fabricated screenshots as evidence. Keep the current clearly labeled category illustrations until verified media are available.

## Implemented integration

The optional `--media` argument of `preview/build_release.py` accepts a reviewed local version-1 manifest. Each item is keyed by an exact catalogue ID and contains one to five entries with thumb/image content-addressed filenames, caption, attribution, source, rights_evidence, license, kind, spoiler, and reviewed=true. The local files belong in the media directory next to the manifest. Review must actually establish permission; a flag or URL alone is not evidence. The build verifies catalogue membership, format, size, hashes and basic image signatures. No photos are downloaded automatically. An empty manifest is the safe default.

Chrome test with two original synthetic PNG fixtures, not screenshots: no media requests before reveal of a spoiler, two-image gallery navigation, image decoding, visible attribution, no horizontal overflow at 390 px, spoiler reset and no uncaught JavaScript error. The fixture remains outside production and the public source. Four media packaging tests and existing regression tests passed. Authenticated, rights-reviewed game photo coverage remains zero; 1,470 candidate associations still need review. Media is not added to the offline service-worker cache.

## Decorative photographic assets (not game captures)

The home and category fallback assets are real-world photos independently licensed under CC0 or CC BY 4.0. They are not linked to an individual item as evidence, and are labeled as off-game atmosphere; hidden spoiler items do not load them. See preview/art-credits.json for exact provenance and hashes; attribution and license links are also displayed in the app footer. Images are cropped, color/contrast adjusted and converted to WebP. The code license does not override asset licenses.
