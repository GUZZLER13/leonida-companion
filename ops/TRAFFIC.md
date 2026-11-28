# Optional aggregate traffic / Fréquentation agrégée facultative

No analytics is enabled by default. The application does not send a tracking beacon and does not create an analytics identifier. This optional administrator-only tool counts successful document requests received by a dedicated Caddy access log, not unique people or sessions.

## Installation (operator review required)

The sample Caddy 2.6.x snippet in `Caddyfile.traffic.example` must be reviewed and imported only in the relevant site block, with a private log destination outside the document root. Do not copy the server's real domain, paths or credentials into the public repository. Validate the complete configuration and verify permissions and rollback before applying it. Test that static resources, recognizable bots and prefetches are excluded, and that IP addresses, URLs, query strings, cookies, user agents and other request headers are absent from the log.

Caddy documentation: https://caddyserver.com/docs/caddyfile/directives/log and https://caddyserver.com/docs/caddyfile/directives/log_skip (named skip_log on Caddy 2.6).

Run from the repository root, using authorized read-only access to the dedicated redacted log:

```sh
python ops/traffic_report.py --sanitized --timezone Europe/Paris < /private/path/traffic.json
python ops/test_traffic_report.py
```

Keep the reports private. For a longer history, aggregate rotated logs or archive daily aggregate totals separately; the example's log retention is bounded, so a single file cannot be assumed to cover all 30 days. Do not combine overlapping log extracts or count them twice. Review applicable privacy rules and retention before enabling the configuration.

## What the numbers mean

- Daily, rolling 7-day, rolling 30-day and all supplied-log totals.
- Reloads may count again. Cached and offline PWA starts are not visible.
- The strict example only counts navigations with Sec-Fetch-Dest: document. Some browsers and bots may be misclassified.
- Device breakdown is deliberately unavailable with fully redacted logs. No IP or visitor identifier is needed.
- The optional unsanitized parser mode is intended for an already authorized transient input, not a recommendation to store raw user information.

## Français

Le compteur mesure les requêtes de navigation réussies, pas les personnes uniques. La configuration proposée filtre les requêtes avant journalisation et supprime la requête et ses en-têtes du journal. Aucun cookie analytique, identifiant visiteur ou appel externe n'est ajouté. Le rapport reste réservé à l'administrateur. Les ouvertures hors ligne ou servies uniquement depuis le cache ne sont pas comptées. Les totaux reflètent uniquement les journaux fournis. La configuration doit être validée et activée par l'opérateur ; elle n'est pas active par défaut.

## Private HTML dashboard

Generate a standalone French administrator report from the dedicated redacted log, outside the public document root:

```sh
python ops/traffic_dashboard.py --timezone Europe/Paris --output /private/path/new-report.html < /private/path/traffic.json
python ops/test_traffic_dashboard.py
```

The dashboard displays four aggregate metrics and a 30-day table with relative-volume bars. It has no JavaScript, external requests or embedded raw records. It refuses to overwrite existing files and uses restrictive permissions on POSIX. The operator must choose a genuinely private destination. Open the file locally; do not expose the directory through the web server. A zero indicates no eligible navigation observed in the supplied data, not proof of zero visitors. Test reports use synthetic data only.
