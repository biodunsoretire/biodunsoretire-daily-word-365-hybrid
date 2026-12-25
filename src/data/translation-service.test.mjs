import test from "node:test";
import assert from "node:assert/strict";
import { getReaderBooks, getTranslationOptions, getTranslationAudioPolicy, LXX_EXTENDED_BOOKS, mapHelloAoBooks, createHelloAoEditionEvidence } from "../translation-service.mjs";
import { BOOKS } from "./programme-365.mjs";

test("independent Reader exposes all nineteen catalogue editions",()=>{
  assert.equal(getTranslationOptions().length,19);
  assert.deepEqual(getTranslationOptions().map(item=>item.id),["KJV","KJVLITE","YOR","OYCB","NLT","AMP","MSG","BSB","WEY","LXX","IBO","LSG","OST","BLI","HAU","HEB","GRK","LAT","LXXEXT"]);
});
test("testament-limited editions only offer books within their actual coverage",()=>{
  assert.equal(getReaderBooks("HEB",BOOKS).length,39);
  assert.equal(getReaderBooks("LXX",BOOKS).length,39);
  assert.equal(getReaderBooks("GRK",BOOKS).length,27);
  assert.equal(getReaderBooks("WEY",BOOKS).length,27);
});
test("expanded Septuagint is a separate collection, not forced into the 66-book canon",()=>{
  assert.equal(LXX_EXTENDED_BOOKS.length,18);
  assert.equal(getReaderBooks("LXXEXT",BOOKS)[0][0],"EST");
});
test("Bíbélì Mímọ́ is enabled through its source-verified Yoruba chapter feed",()=>{
  const yor=getTranslationOptions().find(item=>item.id==="YOR");
  assert.equal(yor.selectable,true);
  assert.equal(yor.availability,"Online Yoruba chapter access with local cache");
  assert.equal(getReaderBooks("YOR",BOOKS).length,66);
});
test("API.Bible audio follows the verified edition-specific permissions",()=>{
  assert.equal(getTranslationAudioPolicy("NLT").allowed,true);
  assert.equal(getTranslationAudioPolicy("MSG").allowed,true);
  assert.equal(getTranslationAudioPolicy("AMP").allowed,false);
  assert.equal(getTranslationAudioPolicy("KJV").allowed,true);
  assert.equal(getTranslationAudioPolicy("YOR").allowed,true);
});

test("Yoruba book list is constrained to books and chapter counts supplied by the source",()=>{
  const rows=mapHelloAoBooks({books:[
    {id:"GEN",numberOfChapters:50},{id:"PSA",numberOfChapters:150},{id:"JHN",numberOfChapters:21},
    {id:"REV",numberOfChapters:22},{id:"XXX",numberOfChapters:99},{id:"EXO",numberOfChapters:0}
  ]},BOOKS);
  assert.deepEqual(rows.map(row=>[row[3],row[2]]),[["GEN",50],["PSA",150],["JHN",21],["REV",22]]);
});
test("Yoruba book mapping retains canonical app ordering and labels",()=>{
  const rows=mapHelloAoBooks({books:[{id:"JHN",numberOfChapters:21},{id:"GEN",numberOfChapters:50}]},BOOKS);
  assert.deepEqual(rows.map(row=>row[1]),["Genesis","John"]);
});

test("HelloAO Yoruba source evidence preserves exact edition metadata and retrieval time",()=>{
  const edition={id:"yor-test-edition",language:"yor",name:"Bíbélì Mímọ́",license:{publicDomain:true,derivatives:"allowed",notice:"Source notice"},licenseUrl:"https://example.org/licence"};
  const catalogue={commercialUse:"allowed",derivatives:"allowed",copyleft:false,publicDomain:false};
  const evidence=createHelloAoEditionEvidence(edition,Date.UTC(2026,11,25,12,0,0),catalogue);
  assert.equal(evidence.provider,"HelloAO Free Use Bible API");
  assert.equal(evidence.editionId,"yor-test-edition");
  assert.deepEqual(evidence.licence,edition.license);
  assert.deepEqual(evidence.catalogueRights,catalogue);
  assert.match(evidence.catalogueRightsScope,/does not replace or override/);
  assert.equal(evidence.retrievedAt,"2026-12-25T12:00:00.000Z");
  assert.deepEqual(evidence.raw,edition);
  assert.match(evidence.metadataEndpoint,/available_translations\.json$/);
});
