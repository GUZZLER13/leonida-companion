"""Create a private, standalone HTML dashboard from redacted access logs.

No web server, no network calls, no JavaScript, no identifiers in the output.
Run outside any public document root and open the resulting file locally.
"""
import argparse
import datetime as dt
import html
import os
import sys
from pathlib import Path
from zoneinfo import ZoneInfo
from traffic_report import report

def render_dashboard(lines, zone, today=None):
    today = today or dt.datetime.now(zone).date()
    stats = report(lines, zone, today=today, sanitized=True)
    escape = html.escape
    def number(value):
        return f"{value:,}".replace(",", "\u202f")
    cards = [
        ("Aujourd’hui", stats["today"]),
        ("7 derniers jours", stats["last_7_days"]),
        ("30 derniers jours", stats["last_30_days"]),
        ("Total des journaux fournis", stats["total_in_input"]),
    ]
    metrics = "".join(f'<section class="metric"><h2>{label}</h2><strong>{number(value)}</strong></section>' for label,value in cards)
    daily = stats["daily"]
    last30 = [(today-dt.timedelta(days=offset)).isoformat() for offset in range(29,-1,-1)]
    peak = max(1, *(daily.get(day, {}).get("visits", 0) for day in last30))
    rows = []
    for day in last30:
        count = daily.get(day, {}).get("visits", 0)
        label = dt.date.fromisoformat(day).strftime("%d/%m/%Y")
        width = round(count / peak * 100, 2)
        rows.append(f'<tr><th scope="row">{label}</th><td><div class="track" aria-hidden="true"><div class="bar" style="width:{width}%"></div></div></td><td class="num">{number(count)}</td></tr>')
    if not daily:
        notice = "Aucune navigation admissible observée dans les journaux fournis. Cela ne prouve pas une absence de visiteurs."
    else:
        notice = f"Première et dernière dates comportant des visites observées : {min(daily)} – {max(daily)}. La couverture réelle peut être partielle."
    return f"""<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Leonida — Fréquentation privée</title>
<style>
:root{{color-scheme:dark;font-family:system-ui,sans-serif;background:#111b23;color:#f1f5f7}}
*{{box-sizing:border-box}}body{{margin:0}}main{{max-width:1040px;margin:auto;padding:clamp(16px,4vw,40px)}}
h1{{font-size:clamp(24px,4vw,36px);margin:0 0 8px}}h2{{font-size:15px;font-weight:600;margin:0 0 10px}}
p{{line-height:1.55;color:#c2ced7}}.eyebrow{{font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#8cd7b3;font-weight:700}}
.metrics{{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin:24px 0}}
.metric,.panel{{border:1px solid #40515e;border-radius:14px;background:#1b2934;padding:18px}}.metric strong{{font-size:32px;font-variant-numeric:tabular-nums}}
.panel h2{{font-size:19px}}table{{width:100%;border-collapse:collapse;font-size:14px}}th,td{{padding:8px 6px;border-bottom:1px solid #344653}}th{{text-align:left;font-weight:500;white-space:nowrap}}.num{{text-align:right;font-variant-numeric:tabular-nums}}.track{{height:11px;background:#32414d;border-radius:6px;overflow:hidden}}.bar{{height:100%;background:#80d5ab;border-radius:6px}}
footer{{font-size:13px;margin-top:22px}}@media print{{:root{{color-scheme:light;background:white;color:#111}}.metric,.panel{{background:white;border-color:#888}}p{{color:#333}}.track{{background:#eee}}}}
</style></head><body><main>
<div class="eyebrow">Leonida · Administration locale</div><h1>Fréquentation</h1>
<p>Situation au {today.strftime("%d/%m/%Y")} · Fuseau {escape(str(zone))}. Rapport statique, réservé à l’administrateur.</p>
<div class="metrics">{metrics}</div>
<section class="panel"><h2>Navigations observées sur 30 jours</h2><p>{escape(notice)}</p><table><thead><tr><th>Date</th><th>Volume relatif</th><th class="num">Visites</th></tr></thead><tbody>{"".join(rows)}</tbody></table></section>
<footer><p>Mesure : requêtes de navigation admissibles, pas des visiteurs uniques. Les rechargements peuvent compter à nouveau. Les ouvertures hors ligne ou uniquement en cache et certains navigateurs ne sont pas observés. Le filtrage des robots est imparfait. Un zéro signifie qu’aucune visite n’a été observée dans les données fournies, pas nécessairement qu’il n’y en a eu aucune. Lignes illisibles : {number(stats["malformed_lines"])}.</p></footer>
</main></body></html>"""

def write_private(path, content):
    # Exclusive creation; never overwrite a report or follow an existing symlink.
    fd = os.open(Path(path), os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as handle:
        handle.write(content)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--timezone", default="UTC")
    parser.add_argument("--output", type=Path, required=True, help="New private HTML file outside the public web root")
    args = parser.parse_args()
    write_private(args.output, render_dashboard(sys.stdin, ZoneInfo(args.timezone)))
