import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { TRANSLATIONS, getTranslation } from "./translation-catalogue.mjs";

const registry=JSON.parse(await readFile(new URL("./translation-provenance.json",import.meta.url),"utf8"));
const byId=new Map(registry.editions.map(item=>[item.id,item]));

test("provenance register contains every active reader edition exactly once",()=>{
  assert.equal(registry.schemaVersion,1);
  assert.equal(registry.editions.length,19);
  assert.equal(byId.size,19);
  assert.deepEqual([...byId.keys()].sort(),TRANSLATIONS.map(item=>item.id).sort());
  for(const item of registry.editions){
    assert.ok(item.name&&item.language&&item.coverage&&item.source&&item.sourceUrl&&item.licence&&item.licenceUrl&&item.rightsStatus&&item.delivery&&item.attribution&&item.changes,item.id+" is missing provenance fields");
    assert.equal(getTranslation(item.id).id,item.id);
  }
});

test("YOR is not conflated with OYCB and remains conditional on its edition metadata",()=>{
  assert.notEqual(byId.get("YOR").source,byId.get("OYCB").source);
  assert.equal(byId.get("YOR").rightsStatus,"conditional");
  assert.equal(byId.get("OYCB").licence,"CC BY-SA 4.0");
});

test("API.Bible translations remain restricted rather than cleared for offline redistribution",()=>{
  for(const id of ["NLT","AMP","MSG"]){
    assert.equal(byId.get(id).rightsStatus,"restricted");
    assert.equal(byId.get(id).delivery,"api-cache");
  }
});

test("mixed and partial-canon resources retain their limitations",()=>{
  assert.match(byId.get("LXX").licence,/38 Swete books including Proverbs/);
  assert.match(byId.get("LXX").licence,/Ecclesiastes supplement/);
  assert.match(byId.get("LXX").changes,/29-chapter/);
  assert.match(byId.get("LXX").changes,/927 chapters/);
  assert.match(byId.get("WEY").coverage,/New Testament only/);
  assert.match(byId.get("HEB").coverage,/Old Testament only/);
  assert.match(byId.get("GRK").coverage,/New Testament only/);
  assert.match(byId.get("LXXEXT").changes,/omissions/i);
  assert.match(byId.get("LXXEXT").coverage,/18 .*227 chapters/);
  assert.match(byId.get("LXXEXT").coverage,/EST \(Esther with its additions; 10 chapters\)/);
});

test("unresolved source and territorial questions remain explicit release gates",()=>{
  assert.ok(Array.isArray(registry.releaseGates)&&registry.releaseGates.length>=1);
  assert.ok(!registry.releaseGates.some(note=>note.startsWith("LXX:")));
  assert.ok(!registry.releaseGates.some(note=>note.startsWith("LXXEXT:")));
  assert.equal(byId.get("WEY").rightsStatus,"cleared");
  assert.match(byId.get("WEY").licence,/Nigeria/);
  assert.match(byId.get("WEY").changes,/1932/);
  assert.ok(registry.releaseGates.some(note=>note.includes("YOR")&&note.includes("licence metadata")));
});
