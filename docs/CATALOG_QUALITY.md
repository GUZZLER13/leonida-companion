# Catalogue quality audit — 2026-11-28

Reviewed Open GTA 6 Map snapshot SHA-256: `289628eedbf72f6139df570fc96071fbf2102149bd23920d6a2783789e3a1631`.

## Reviewed correction

40 records labelled Knife flight were incorrectly classified as weapons. These are aircraft stunts. Reference: https://www.gtabase.com/gta-6/map/?feature=knife-flight (accessed 2026-11-28). This independently supports the category distinction, not the exact coordinates or completion conditions of each source point. French UI label: Vol sur la tranche.

The regenerated catalogue contains 5,838 entries. Comparison with the deployed baseline confirmed exactly 40 changed records, no missing or new IDs, no coordinate changes, and all 68 existing French secret descriptions retained. Weapon locations decrease from 252 to 212 and activity locations increase from 1,192 to 1,232. These are location records, not distinct weapon models or official completion totals.

## Remaining gaps

| Category | Records | Described | French descriptions | Individual source URLs |
|---|---:|---:|---:|---:|
| Vehicles | 472 | 322 | 0 | 0 |
| Weapon locations (corrected) | 212 | 196 | 0 | 0 |
| Secrets | 71 | 68 | 68 | 0 |
| Collections | 1,370 | 947 | 0 | 0 |
| Money | 1,010 | 777 | 0 | 0 |

The corrected weapon description count was rechecked on the regenerated catalogue: 196. Community descriptions and confidence labels do not establish in-game verification. Missing descriptions must remain unknown until reviewed. Do not infer prices, rarity or performance from a location name.

## Release note

The source SHA is unchanged by a converter correction. Rebuild from the pinned input explicitly; a source-only refresh can legitimately report unchanged. Review classification changes as an intentional migration, run the quality test, compare identifiers and coordinates, and use the approved immutable release process. Do not disable the automated refresh classification guard to publish this correction.

## Three incomplete secrets: review queue

The existing IDs `easter-egg-007` (Killer Whale), `easter-egg-009` (SOS Phone Video) and `easter-egg-048` (#NoFlushers QR Code) lack descriptions. Public guides name these themes, but place labels differ and the exact correspondence of individual map points has not been established. Do not merge or relocate them on name alone. Review against in-game captures and these candidate references: https://www.gtabase.com/gta-6/map/?feature=easter-eggs ; https://gtaguide.fr/carte/easter-eggs/ ; https://www.dexerto.com/wikis/gta-6/easter-eggs/dont-flush-qr-code-easter-egg/ . The QR code may occur at multiple sites. No external description has been copied into the catalogue.
