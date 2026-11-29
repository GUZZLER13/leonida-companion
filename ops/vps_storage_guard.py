"""Fail-closed storage preflight for Leonida's Hetzner operator commands."""
import os
import socket
import subprocess
from pathlib import Path

MOUNT = Path(os.environ.get("LEONIDA_SSD_MOUNT", "/mnt/leonida-unconfigured"))
ROOT = MOUNT / "leonida"
UUID = os.environ.get("LEONIDA_SSD_UUID")
RESERVE = 3 * 1024**3

def on_vps():
    return (socket.gethostname() == "n8n-server"
            or Path("/srv/vortex-workspaces").is_dir()
            or os.environ.get("LEONIDA_VPS") == "1")

def require_vps_storage(*outputs):
    if not on_vps():
        return
    try:
        if not UUID or not os.environ.get("LEONIDA_SSD_MOUNT"):
            raise ValueError("SSD mount and UUID must be configured")
        mounted = subprocess.check_output(
            ["findmnt", "-n", "-o", "UUID,FSTYPE", "-M", str(MOUNT)],
            text=True, timeout=5).split()
        if mounted != [UUID, "ext4"] or not MOUNT.is_mount():
            raise ValueError("expected SSD is not mounted")
        root = ROOT.resolve(strict=True)
        if root != ROOT or not root.is_dir() or root.stat().st_dev != MOUNT.stat().st_dev:
            raise ValueError("dedicated SSD directory missing or on wrong device")
        if root.stat().st_dev == Path("/").stat().st_dev:
            raise ValueError("SSD resolves to system disk")
        for output in outputs:
            path = Path(output).resolve()
            if not path.is_relative_to(root):
                raise ValueError(f"output outside dedicated SSD: {path}")
            parent = path
            while not parent.exists():
                parent = parent.parent
            if not parent.is_dir() and parent != path:
                raise ValueError(f"not a directory: {parent}")
            if parent.stat().st_dev != root.stat().st_dev:
                raise ValueError(f"wrong output filesystem: {parent}")
            vfs = os.statvfs(parent)
            if vfs.f_flag & os.ST_RDONLY or not os.access(parent, os.W_OK):
                raise ValueError(f"SSD path is not writable: {parent}")
            if vfs.f_bavail * vfs.f_frsize < RESERVE:
                raise ValueError("SSD free space below 3 GiB reserve")
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        raise SystemExit(f"LEONIDA SSD: stopped before writing: {exc}") from exc

if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("outputs", nargs="+")
    args = parser.parse_args()
    require_vps_storage(*args.outputs)
    print("Leonida storage preflight OK")
