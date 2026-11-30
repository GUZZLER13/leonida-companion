"use strict";
const fs = require("node:fs");
const path = require("node:path");
const Nearby = require("../preview/nearby-model.js");

function load(p) { return JSON.parse(fs.readFileSync(p, "utf8")); }

function main(activityPath, landmarkPath, mediaPath, outPath) {
  const activity = load(activityPath);
  const landmark = load(landmarkPath);
  const media = mediaPath && fs.existsSync(mediaPath) ? load(mediaPath) : { items: {} };
  const acts = Array.isArray(activity.points) ? activity.points : [];
  const lands = Array.isArray(landmark.points) ? landmark.points : [];
  const mediaItems = media.items && typeof media.items === "object" ? media.items : {};
  const withdrawn = lands.filter(p => p && p.confidence === "withdrawn");
  const merged = Nearby.mergeCatalogs(acts, lands);
  const points = merged.points || [];
  const aliases = [...(merged.aliases || new Map())];
  const disagreements = points.filter(p => p.sourceDisagreement);
  const kindConflicts = [];
  const landById = new Map(lands.map(p => [p.id, p]));
  for (const p of points) {
    for (const lid of p.aliasIds || []) {
      const q = landById.get(lid);
      if (q && q.kind && p.kind && q.kind !== p.kind) {
        kindConflicts.push({ id: p.id, aliasId: lid, name: p.name, activityKind: p.kind, landmarkKind: q.kind });
      }
    }
  }
  const invalid = points.filter(p => !p || typeof p.id !== "string" || typeof p.name !== "string" || !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < 0 || p.x > 1024 || p.y < 0 || p.y > 1024);
  const byKind = {};
  let withPhoto = 0, withoutPhoto = 0;
  const missingPhoto = [];
  for (const p of points) {
    byKind[p.kind] = (byKind[p.kind] || 0) + 1;
    const ids = [p.id, ...(p.aliasIds || [])];
    if (ids.some(id => mediaItems[id])) withPhoto++;
    else {
      withoutPhoto++;
      if (missingPhoto.length < 40) missingPhoto.push({ id: p.id, name: p.name, kind: p.kind });
    }
  }
  const coordConflicts = disagreements.map(p => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
    position: { x: p.x, y: p.y },
    alternate: p.alternatePosition || null,
    displacement: p.alternatePosition ? Math.hypot(p.x - p.alternatePosition.x, p.y - p.alternatePosition.y) : null
  }));
  const report = {
    generated: new Date().toISOString(),
    coordinate_system: activity.coordinate_system || "gtadb-1024",
    sources: {
      activity: { source: activity.source, source_url: activity.source_url, license_url: activity.license_url, points: acts.length, sha256: activity.sha256 || null },
      landmarks: { source: landmark.source, source_url: landmark.source_url, license_url: landmark.license_url, points: lands.length, withdrawn: withdrawn.length, sha256: landmark.sha256 || null },
      media: { items: Object.keys(mediaItems).length }
    },
    totals: {
      activity: acts.length,
      landmarks: lands.length,
      withdrawn_landmarks: withdrawn.length,
      aliases_deduped: aliases.length,
      merged_unique: points.length,
      invalid_coordinates: invalid.length,
      kind_conflicts: kindConflicts.length,
      coordinate_conflicts: coordConflicts.length,
      with_photo: withPhoto,
      without_photo: withoutPhoto
    },
    by_kind: byKind,
    aliases: aliases.slice(0, 80).map(([lid, aid]) => ({ landmarkId: lid, activityId: aid })),
    coordinate_conflicts: coordConflicts,
    kind_conflicts: kindConflicts,
    withdrawn: withdrawn.map(p => ({ id: p.id, name: p.name, kind: p.kind })),
    missing_photo_sample: missingPhoto,
    notes: [
      "Les catalogues d’activité (Open GTA 6 Map, CC BY 4.0) et de repères (GTADB, CC BY 4.0) sont recoupés par identifiant de nom normalisé, catégorie et proximité.",
      "Les alias retirent les doublons visibles ; les désaccords de position sont conservés sur la fiche (sourceDisagreement) sans écraser une coordonnée par l’autre.",
      "Les photos viennent du catalogue média existant, joint aussi via les identifiants alias. Aucune image n’est inventée."
    ]
  };
  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2) + "\n");
  }
  return report;
}

if (require.main === module) {
  const root = path.resolve(__dirname, "..");
  const act = process.argv[2] || process.env.ACTIVITY_CATALOG || "/tmp/activity-catalog.json";
  const land = process.argv[3] || process.env.LANDMARK_CATALOG || "/tmp/landmark-catalog.json";
  const media = process.argv[4] || process.env.MEDIA_CATALOG || "/tmp/media-catalog.json";
  const out = process.argv[5] || path.join(root, "ops/catalog-conflict-report.json");
  const report = main(act, land, media, out);
  console.log(JSON.stringify(report.totals, null, 2));
  console.log("wrote", out);
}

module.exports = { main };
