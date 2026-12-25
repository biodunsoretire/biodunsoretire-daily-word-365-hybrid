import test from "node:test";
import assert from "node:assert/strict";
import { getReaderBooks, getTranslationOptions, getTranslationAudioPolicy, LXX_EXTENDED_BOOKS } from "../translation-service.mjs";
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
