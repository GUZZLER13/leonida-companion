# Leonida — visual reference and acceptance criteria

The approved reference is the neon Miami-inspired set of mobile mockups from 28 November 2026: discovery, immersive map, illustrated catalogue, individual details and private administration. These are design references, not evidence of game content or map geometry.

## Design system

- Dark midnight background #101321, pink #ff4caa, turquoise water #073542, green land #315d35, violet #a855d0, completed green #52e5a0.
- Original sunset/palm identity, consistent outlined icons, rounded dark cards, restrained glow, readable typography and accessible contrast.
- Mobile first: compact brand, scrollable category chips above the map, map-first discovery, visual cards below, persistent bottom navigation, filters and manual positioning expandable on demand.
- Desktop: prominent interactive map and result cards, with full details and progression accessible without replacing the map unnecessarily.
- No route, automatic GPS, travel-time estimate or turn-by-turn directions. Manual position and proximity filtering remain available. Legacy backup circuit fields can be read for compatibility but are inactive.
- Real green completion states, favorites, notes, recoverable local backups and offline atlas.

## Atlas

Keep actual source coordinates and licensed geometry. Do not use the generated mockup map as a geographical reference or claim it reproduces the game. Match its visual palette and immersion with the real atlas. Preserve the existing attributed HD map as a selectable mode. Test coastal outlines, roads, markers, zoom, touch interaction, fallback and offline behavior. No invented kilometer scale.

## Media

Every relevant record should eventually have a verified, authorized thumbnail and larger detail image when available. Track stable record ID, exact source URL, license, attribution, media hash and whether the image is an actual game capture or illustration. Do not copy unauthorized assets or use a generated image as evidence of the identity, location, performance, appearance or existence of a game item. Do not imply a generic category icon is a photograph. Current fallback cards are clearly labelled category illustrations; photographic coverage is not implemented.

## Acceptance

Compare actual screenshots at desktop and mobile sizes against the reference before merging. Validate no overflow, no hidden essential actions, keyboard and touch interaction, theme, image loading, stable progression, PWA update and offline use. Verify the HD assets separately. The design branch is stacked on the progress/backup branch; integrate after its independent approval. The public catalogue coverage target is 100% of currently known records with useful evidence-backed information, not an unproven assertion that every game item is known. Keep catalogue coverage distinct from player completion.
