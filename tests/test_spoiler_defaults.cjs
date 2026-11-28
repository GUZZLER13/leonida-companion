const assert=require("node:assert/strict"),N=require("../preview/nearby-model.js");
assert.equal(N.options(null).spoilerLevel,"details");
assert.equal(N.options({spoilers:false}).spoilerLevel,"details");
assert.equal(N.options({spoilers:true}).spoilerLevel,"solution");
for(const level of ["none","hints","details","solution"])assert.equal(N.options({spoilerLevel:level}).spoilerLevel,level);
const p={id:"unique",name:"Arme",x:500,y:500,kind:"weapons",frLabel:"Arme unique",spoiler:true};
assert.equal(N.select([p],null,{}).points.length,1);
console.log("8 spoiler defaults assertions passed");
