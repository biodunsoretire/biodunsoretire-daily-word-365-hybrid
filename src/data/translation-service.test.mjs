import test from "node:test";
import assert from "node:assert/strict";
import { getReaderBooks, getTranslationOptions, getTranslationAudioPolicy, LXX_EXTENDED_BOOKS } from "../translation-service.mjs";
import { BOOKS } from "./programme-365.mjs";

test("Reader exposes eighteen approved editions including the complete Yoruba OYCB",()=>{const options=getTranslationOptions();assert.equal(options.length,18);assert.deepEqual(options.map(x=>x.id),["KJV","KJVLITE","NLT","AMP","MSG","BSB","WEY","LXX","OYCB","IBO","LSG","OST","BLI","HAU","HEB","GRK","LAT","LXXEXT"]);const yoruba=options.find(x=>x.id==="OYCB");assert.equal(yoruba.language,"yo");assert.equal(yoruba.scope,"full-bible");assert.equal(yoruba.selectable,true);assert.equal(getReaderBooks("OYCB",BOOKS).length,66);});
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
test("API.Bible audio follows the verified edition-specific permissions",()=>{
  assert.equal(getTranslationAudioPolicy("NLT").allowed,true);
  assert.equal(getTranslationAudioPolicy("MSG").allowed,true);
  assert.equal(getTranslationAudioPolicy("AMP").allowed,false);
  assert.equal(getTranslationAudioPolicy("KJV").allowed,true);
});

