#!/usr/bin/env bash
# Leonida-only host cutover, preserves all originals. Run from an independent authorized SSH session.
set -Eeuo pipefail
umask 077
[[ $EUID == 0 ]] || { echo 'Root operator required'; exit 1; }
ssd=/mnt/HC_Volume_106963451
base="$ssd/leonida"
[[ "$(findmnt -n -M "$ssd" -o UUID,FSTYPE)" == '0d47f0dc-de48-4867-a581-935e5da62237 ext4' ]]
[[ "$(stat -c %d "$ssd")" != "$(stat -c %d /)" ]]
[[ ",$(findmnt -n -M "$ssd" -o OPTIONS)," == *,rw,* ]]
(( $(df -B1 --output=avail "$ssd" | tail -1) >= 3*1024*1024*1024+512*1024*1024 ))
site=/var/www/leonida
inbox=/srv/vortex-workspaces/service-inbox/web-leonida
ssite="$base/site"
sinbox="$base/releases/inbox"
for p in "$site" "$inbox" "$ssite" "$sinbox"; do [[ -d "$p" && ! -L "$p" ]]; done
[[ "$(stat -c %u "$ssite")" == 0 ]]
[[ "$(stat -c %u "$sinbox")" == "$(id -u vortex-mcp)" ]]
[[ "$(stat -c %u "$inbox")" == "$(id -u vortex-mcp)" ]]
[[ "$(stat -c %d "$ssite")" == "$(stat -c %d "$ssd")" ]]
[[ "$(stat -c %d "$sinbox")" == "$(stat -c %d "$ssd")" ]]
for p in "$site" "$inbox"; do
 if findmnt -n -M "$p" >/dev/null; then echo "Existing mount: $p; inspect before retry"; exit 1; fi
done
for n in current previous; do
 [[ "$(readlink "$site/production/$n")" == "$(readlink "$ssite/production/$n")" ]]
done
# All existing release files must already be present and identical. Extra SSD files allowed.
for pair in site inbox; do
 if [[ "$pair" == site ]]; then src=$site; dst=$ssite; else src=$inbox; dst=$sinbox; fi
 delta=$(rsync -rlncx --itemize-changes -- "$src/" "$dst/")
 [[ -z "$delta" ]] || { echo "Existing files differ: $pair; reconcile before cutover"; printf '%s\n' "$delta" | head -20; exit 1; }
done
siteunit=$(systemd-escape --path --suffix=mount "$site")
inboxunit=$(systemd-escape --path --suffix=mount "$inbox")
for unit in "$siteunit" "$inboxunit"; do
 [[ ! -e "/etc/systemd/system/$unit" && ! -L "/etc/systemd/system/$unit" ]] || { echo "Existing unit: $unit"; exit 1; }
done
before=$(curl -fsS --max-time 20 https://leonida.guzzler-bot.cloud/version.json | sha256sum | cut -d' ' -f1)
[[ "$before" == "$(sha256sum "$ssite/production/current/version.json" | cut -d' ' -f1)" ]]
rollback(){
 local rc=$?
 trap - ERR
 echo 'Cutover failed; restoring original paths'
 systemctl disable "$siteunit" "$inboxunit" >/dev/null 2>&1 || true
 systemctl stop "$inboxunit" "$siteunit" || true
 # Preserve the generated units for inspection, but do not enable them.
 echo "Original content retained. Inspect mount state before retry."
 findmnt -M "$site" || true
 findmnt -M "$inbox" || true
 exit "$rc"
}
trap rollback ERR
for pair in site inbox; do
 if [[ "$pair" == site ]]; then src=$ssite; dst=$site; unit=$siteunit; else src=$sinbox; dst=$inbox; unit=$inboxunit; fi
 cat > "/etc/systemd/system/$unit" <<UNIT
[Unit]
Description=LEONIDA SSD bind mount ($pair)
RequiresMountsFor=$src
Before=caddy.service vortex-admin-broker.service
[Mount]
What=$src
Where=$dst
Type=none
Options=bind
[Install]
WantedBy=local-fs.target
UNIT
 chmod 0644 "/etc/systemd/system/$unit"
done
systemctl daemon-reload
systemctl start "$siteunit" "$inboxunit"
for p in "$site" "$inbox"; do
 [[ "$(stat -c %d "$p")" == "$(stat -c %d "$ssd")" ]]
done
for svc in caddy.service vortex-admin-broker.service; do
 pid=$(systemctl show "$svc" -p MainPID --value)
 [[ "$pid" =~ ^[1-9][0-9]*$ ]]
 [[ "$(nsenter -t "$pid" -m -- stat -c %d "$site")" == "$(stat -c %d "$ssd")" ]]
 if [[ "$svc" == vortex-admin-broker.service ]]; then
  [[ "$(nsenter -t "$pid" -m -- stat -c %d "$inbox")" == "$(stat -c %d "$ssd")" ]]
 fi
done
after=$(curl -fsS --max-time 20 https://leonida.guzzler-bot.cloud/version.json | sha256sum | cut -d' ' -f1)
[[ "$after" == "$before" ]]
systemctl enable "$siteunit" "$inboxunit"
trap - ERR
echo 'LEONIDA_SSD_CUTOVER_OK — originals retained, no gateway restart, no publication yet'
findmnt -M "$site"; findmnt -M "$inbox"
