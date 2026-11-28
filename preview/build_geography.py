"""Prepare a scalable atlas from licensed Open GTA 6 Map geometry."""
import argparse
import hashlib
import json
import math
from pathlib import Path


TYPES = {"minor", "street", "main", "highway"}


def path(raw, minimum):
    if not isinstance(raw, list) or not minimum <= len(raw) <= 100_000:
        raise ValueError("invalid geometry path")
    cleaned = []
    for point in raw:
        if (not isinstance(point, list) or len(point) != 2
                or not all(type(value) in (float, int) and math.isfinite(value) and 0 <= value <= 1024 for value in point)):
            raise ValueError("geometry outside atlas coordinates")
        xy = [round(value, 2) for value in point]
        if not cleaned or xy != cleaned[-1]:
            cleaned.append(xy)
    return cleaned if len(cleaned) >= minimum else []


def with_bounds(paths):
    x, y = zip(*(point for line in paths for point in line))
    return [min(x), min(y), max(x), max(y), paths]


def build(roads_file, land_file):
    roads_raw, land_raw = [Path(file).read_bytes() for file in (roads_file, land_file)]
    if max(len(roads_raw), len(land_raw)) > 10_000_000:
        raise ValueError("geometry source exceeds size limit")
    roads, land = json.loads(roads_raw), json.loads(land_raw)
    if roads.get("type") != "FeatureCollection" or not isinstance(land, list):
        raise ValueError("invalid Open GTA 6 Map geometry")
    regions = []
    for polygon in land:
        if not isinstance(polygon, list) or not polygon:
            raise ValueError("invalid land polygon")
        rings = [path(ring, 3) for ring in polygon]
        if rings[0]:
            regions.append(with_bounds([ring for ring in rings if ring]))
    classes = {name: [] for name in sorted(TYPES)}
    for feature in roads["features"]:
        geom, kind = feature["geometry"], feature["properties"]["kind"]
        if kind not in TYPES or geom["type"] not in {"LineString", "MultiLineString"}:
            raise ValueError("unknown road geometry or class")
        lines = [geom["coordinates"]] if geom["type"] == "LineString" else geom["coordinates"]
        for raw in lines:
            line = path(raw, 2)
            if line:
                classes[kind].append(with_bounds([line]))
    if not regions or not any(classes.values()):
        raise ValueError("empty atlas")
    return {
        "version": 1,
        "source": "Open GTA 6 Map",
        "license": "CC BY 4.0",
        "sha256": {"roads": hashlib.sha256(roads_raw).hexdigest(), "land": hashlib.sha256(land_raw).hexdigest()},
        "land": regions,
        "roads": classes,
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("roads")
    parser.add_argument("land")
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    geography = build(args.roads, args.land)
    args.output.write_text(json.dumps(geography, separators=(",", ":")), encoding="utf-8")
