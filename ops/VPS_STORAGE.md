# Leonida VPS storage — P0

Production is currently rooted at /var/www/leonida/production; VORTEX's
static release inbox is /srv/vortex-workspaces/service-inbox/web-leonida.
Historical project workspaces are /srv/vortex-workspaces/leonida-*.
Configure the expected ext4 volume mount and UUID in the host deployment
environment; do not commit machine-specific identifiers.

## Current policy and migration sequence
* Do not disable ProtectSystem=strict, remount the entire volume or alter other projects.
* A host administrator must provision the dedicated leonida directory, permit
  traversal of the SSD root for the service identity only, and expose only
  the necessary Leonida paths as writable to the VORTEX agent.
  Production remains managed by the privileged static publication broker.
* Copy existing project workspaces, static inbox and production tree to SSD
  with metadata and symlinks preserved. Verify via checksum dry-run before cutover.
* Preserve current/previous release symlinks and URLs. Bind mounts at the
  two historical publication paths are an option, provided the broker checks
  that the expected volume is mounted before every publication.
* Persist approved mounts and dependencies, test after restart, keep originals
  for rollback. No deletion without explicit owner approval.
* Do not start new bulk operations until storage permissions and broker
  publication routing have been approved and tested.

## Operator safeguard
On the VPS, the media batch, assembly, official media pilot, tile packer and
release build CLI now refuse output outside the dedicated SSD directory.
They validate the mount UUID, filesystem, device, writable destination and
a minimum 3 GiB free-space reserve. Local development is unaffected.
Use the explicit preflight for custom commands and automation:
```sh
export LEONIDA_SSD_MOUNT=/path/to/mounted-volume
export LEONIDA_SSD_UUID=replace-with-expected-filesystem-uuid
python3 ops/vps_storage_guard.py "$LEONIDA_SSD_MOUNT/leonida/imports/new-batch"
```
Set LEONIDA_VPS=1 for jobs on this host whose runtime identity differs.
This is an operator preflight, not a replacement for broker-side validation,
filesystem quotas, safe temporary directory configuration or mount policy.
The privileged broker and any external shell/download or n8n steps still
need their own equivalent checks. No production migration is performed by
this change.
