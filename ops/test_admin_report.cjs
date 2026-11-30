const assert=require("node:assert/strict");
const {render}=require("./admin_report.cjs");
const p={id:"open-gta6:test-001",name:"<script>bad</script>",x:30,y:40,kind:"vehicles",confidence:"community",description_fr:"Description"};
const v={active_distinct:1,media_count:0,merged_main:"abc",tile_count:1};
const input={activities:[p],landmarks:[],media:{items:{}},version:v,release:{merged_main:"abc"}};
const page=render(input);
assert(page.includes("Descriptions françaises"));
assert(page.includes("100 %"));
assert(page.includes("Non mesurée"));
assert(page.includes("Couverture exhaustive du jeu : indéterminée"));
assert(!page.includes("<script>"));
assert.throws(()=>render({...input,version:{...v,active_distinct:2}}),/disagree/);
assert.throws(()=>render({...input,version:{...v,media_count:1}}),/disagree/);
console.log("Private admin metrics and metadata consistency OK");

const photo={kind:"capture",thumb:"media/test.webp",image:"media/full.webp",source:"https://example.test/source",attribution:"Fixture",rights_evidence:"https://example.test/rights",spoiler:false};
const latest={...input,media:{items:{[p.id]:[photo]}},version:{...v,media_count:1,merged_main:"def"},release:{merged_main:"def"},previous:input};
const history=render(latest);
assert(history.includes('Évolution de la couverture'));
assert(history.includes('Écart : +100 points'));
assert(history.includes('1 nouvelles fiches avec photo'));
assert(history.includes('Nouvelle photo'));
assert(!history.includes("<script>"));
assert.throws(()=>render({...latest,previous:{...input,version:{...v,media_count:1}}}),/Previous release metadata/);
assert(page.includes("Historique indisponible"));
console.log("Private admin real coverage history OK");

// The mobile reference uses real icons, semantic links and grouped coverage.
assert(page.includes('class="admin-wordmark"'));
assert(page.includes('class="category-meter"'));
for (const id of ["catalogue","traffic","updates","tools"]) {
 assert(page.includes('href="#'+id+'"'));
 assert(page.includes('id="'+id+'"'));
}
assert(page.includes('stroke-dasharray="0 100"'));
assert(history.includes('stroke-dasharray="100 100"'));
assert(page.includes("default-src 'none'"));
console.log("Admin reference layout, real arcs and private CSP OK");
