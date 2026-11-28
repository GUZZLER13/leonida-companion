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


def add_detail(atlas, surface_file=None, labels_file=None):
    if surface_file:
        raw=Path(surface_file).read_bytes()
        if len(raw)>10_000_000:raise ValueError("surface exceeds size limit")
        data=json.loads(raw)
        if data.get("type")!="FeatureCollection" or len(data["features"])>20000:raise ValueError("invalid surface")
        layers={k:[] for k in ("shallow","park","urban","paved","building","sand")}
        for f in data["features"]:
            layer=f["properties"]["layer"];geom=f["geometry"]
            if layer not in layers or geom["type"] not in ("Polygon","MultiPolygon"):raise ValueError("unknown surface layer")
            polygons=[geom["coordinates"]] if geom["type"]=="Polygon" else geom["coordinates"]
            for poly in polygons:
                if not poly:raise ValueError("empty surface polygon")
                rings=[path(r,3) for r in poly]
                if rings[0]:layers[layer].append(with_bounds([r for r in rings if r]))
        atlas["surface"]=layers
        atlas["sha256"]["surface"]=hashlib.sha256(raw).hexdigest()
    if labels_file:
        raw=Path(labels_file).read_bytes()
        if len(raw)>200_000:raise ValueError("labels exceeds size limit")
        rows=json.loads(raw)
        if not isinstance(rows,list) or len(rows)>1000:raise ValueError("invalid labels")
        labels=[]
        for r in rows:
            name=r["name"];x,y=r["x"],r["y"]
            if not isinstance(name,str) or not 0<len(name)<=100 or any(type(v) not in (int,float) or not math.isfinite(v) or not 0<=v<=1024 for v in (x,y)):raise ValueError("invalid label")
            labels.append({"name":name,"x":x,"y":y})
        atlas["labels"]=labels
        atlas["sha256"]["labels"]=hashlib.sha256(raw).hexdigest()
    return atlas


def build(roads_file, land_file, surface_file=None, labels_file=None):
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
    return add_detail({
        "version": 1,
        "source": "Open GTA 6 Map",
        "license": "CC BY 4.0",
        "sha256": {"roads": hashlib.sha256(roads_raw).hexdigest(), "land": hashlib.sha256(land_raw).hexdigest()},
        "land": regions,
        "roads": classes,
    },surface_file,labels_file)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("roads")
    parser.add_argument("land")
    parser.add_argument("output", type=Path)
    parser.add_argument("--surface")
    parser.add_argument("--labels")
    args = parser.parse_args()
    geography = build(args.roads, args.land,args.surface,args.labels)
    args.output.write_text(json.dumps(geography, separators=(",", ":")), encoding="utf-8")
