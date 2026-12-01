"""Build a new shell-only delivery archive without extracting a second site.

No network, no deployment, no removal of existing files. The source archive
must be the verified, currently published archive; only known shell files
and release metadata are replaced, optionally with a validated media manifest. The final name is its content digest.
"""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path, PurePosixPath
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

MAX_ARCHIVE = 128 * 1024 * 1024
SHA = re.compile(r"[0-9a-f]{64}")
REV = re.compile(r"[0-9a-f]{40}")

def digest(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()

def rewrite(source, dest, revision, expected, replacements, *, allow_additions=False, allow_media=False, keep_media=None):
    source, dest = Path(source), Path(dest)
    if not REV.fullmatch(revision) or not SHA.fullmatch(expected):
        raise ValueError("invalid release identity")
    if source.is_symlink() or not source.is_file() or source.stat().st_size > MAX_ARCHIVE:
        raise ValueError("unsafe source archive")
    if digest(source) != expected:
        raise ValueError("source archive digest mismatch")
    if not dest.is_dir() or dest.is_symlink():
        raise ValueError("invalid destination")
    fd, tmp = tempfile.mkstemp(prefix=".leonida-build-", dir=dest)
    temp = Path(tmp)
    seen = set()
    pruned = 0
    if keep_media is not None:
        if not allow_media or any(not re.fullmatch(r"media/[0-9a-f]{64}\.(?:webp|jpg|png)", n) for n in keep_media):
            raise ValueError("invalid media retention set")
    try:
        with os.fdopen(fd, "wb") as out, tarfile.open(source, "r:") as original:
            with tarfile.open(fileobj=out, mode="w", format=tarfile.USTAR_FORMAT) as target:
                for member in original:
                    path = PurePosixPath(member.name)
                    if path.is_absolute() or ".." in path.parts or str(path) != member.name or not member.isfile() or member.name in seen:
                        raise ValueError("unsafe source member")
                    seen.add(member.name)
                    if keep_media is not None and re.fullmatch(r"media/[0-9a-f]{64}\.(?:webp|jpg|png)", member.name) and member.name not in keep_media:
                        if member.name in replacements:
                            raise ValueError("media retention conflicts with replacement")
                        pruned += 1
                        continue
                    entry = tarfile.TarInfo(member.name)
                    entry.mode = 0o644
                    if member.name in replacements:
                        payload = replacements[member.name]
                        entry.size = len(payload)
                        target.addfile(entry, io.BytesIO(payload))
                    else:
                        entry.size = member.size
                        with original.extractfile(member) as data:
                            target.addfile(entry, data)
                missing = replacements.keys() - seen
                if missing and not allow_additions:
                    raise ValueError("replacement missing in source")
                for name in sorted(missing):
                    path = PurePosixPath(name)
                    media_path = allow_media and isinstance(replacements[name], bytes) and re.fullmatch(r"media/[0-9a-f]{64}\.webp", name) and hashlib.sha256(replacements[name]).hexdigest() == path.stem
                    if path.is_absolute() or (len(path.parts) != 1 and not media_path) or ".." in path.parts or str(path) != name or not isinstance(replacements[name], bytes):
                        raise ValueError("unsafe added member")
                    entry = tarfile.TarInfo(name)
                    entry.mode = 0o644
                    entry.size = len(replacements[name])
                    target.addfile(entry, io.BytesIO(replacements[name]))
            out.flush()
            os.fsync(out.fileno())
        if temp.stat().st_size > MAX_ARCHIVE:
            raise ValueError("delivery archive too large")
        sha = digest(temp)
        final = dest / (revision + "-" + sha + ".tar")
        # No overwrite, even if the final name already exists.
        os.link(temp, final)
        return final, len(seen) - len(replacements.keys() & seen) - pruned
    finally:
        temp.unlink(missing_ok=True)

def build(repo, current, inbox, revision, media_manifest=None):
    repo, current, inbox = Path(repo), Path(current), Path(inbox)
    if not REV.fullmatch(revision):
        raise ValueError("invalid revision")
    current = current.resolve(strict=True)
    old_rev, old_sha = current.name.split("-")
    if not REV.fullmatch(old_rev) or not SHA.fullmatch(old_sha):
        raise ValueError("invalid current release directory")
    source = inbox / (current.name + ".tar")
    if source.stat().st_dev != current.stat().st_dev or source.stat().st_dev != inbox.stat().st_dev:
        raise ValueError("storage devices differ")
    if shutil.disk_usage(inbox).free < 3 * 1024**3 + MAX_ARCHIVE:
        raise ValueError("insufficient SSD reserve")
    sys.path.insert(0, str(repo / "preview"))
    from build_release import SHELL, versioned_worker
    def blob(name):
        return subprocess.check_output(["git", "-C", str(repo), "show", revision + ":preview/" + name])
    if subprocess.check_output(["git", "-C", str(repo), "rev-parse", "origin/main"], text=True).strip() != revision:
        raise ValueError("revision not current main")
    if digest(source) != old_sha:
        raise ValueError("archive mismatch")
    with tarfile.open(source, "r:") as t:
        members = {member.name for member in t.getmembers()}
        def read(name):
            if name not in members:
                return None
            with t.extractfile(name) as f:
                return f.read()
        for name in ("version.json", "release.json", "index.html"):
            if read(name) != (current / name).read_bytes():
                raise ValueError("current site differs from archive")
        version = json.loads(read("version.json"))
        release = json.loads(read("release.json"))
        if version["merged_main"] != old_rev or release["merged_main"] != old_rev:
            raise ValueError("source revision mismatch")
        assets = {n: blob(n) for n in SHELL}
        from pwa_icons import icon_assets
        assets.update(icon_assets())
        if (repo / "preview/sw.js").read_bytes() != blob("sw.js"):
            raise ValueError("local service worker differs from revision")
        if media_manifest is not None:
            from build_media import package
            known_ids = {p["id"] for name in ("activity-catalog.json", "landmark-catalog.json") for p in json.loads(read(name))["points"]}
            with tempfile.TemporaryDirectory(prefix="leonida-media-", dir=inbox) as stage:
                staged = Path(stage)
                media_info = package(staged, known_ids, Path(media_manifest))
                assets["media-catalog.json"] = (staged / "media-catalog.json").read_bytes()
                if (staged / "media").is_dir():
                    for image in (staged / "media").iterdir():
                        assets["media/" + image.name] = image.read_bytes()
                release["media"] = media_info
                version["media_count"] = media_info["illustrated_records"]
        assets["sw.js"] = versioned_worker(repo / "preview", assets)
        version["merged_main"] = revision
        release.update({"revision":revision,"merged_main":revision})
        assets.update({"version.json":json.dumps(version,ensure_ascii=False,sort_keys=True).encode(),
                       "release.json":json.dumps(release,ensure_ascii=False,sort_keys=True).encode()})
        changes = {n: b for n,b in assets.items() if b != read(n)}
    keep_media = {n for n in assets if n.startswith("media/")} if media_manifest is not None else None
    result, unchanged = rewrite(source,inbox,revision,old_sha,changes,allow_additions=True,allow_media=media_manifest is not None,keep_media=keep_media)
    return {"revision":revision,"sha256":result.stem.split("-")[1],"archive":str(result),
            "bytes":result.stat().st_size,"changed":sorted(changes),"unchanged":unchanged}

if __name__ == "__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("repo",type=Path)
    p.add_argument("current",type=Path)
    p.add_argument("inbox",type=Path)
    p.add_argument("revision")
    p.add_argument("--media-manifest",type=Path)
    a=p.parse_args()
    print(json.dumps(build(a.repo,a.current,a.inbox,a.revision,a.media_manifest),ensure_ascii=False))