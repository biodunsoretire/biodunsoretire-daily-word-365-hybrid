import test from "node:test";
import assert from "node:assert/strict";
import { getReaderBooks, getTranslationOptions, getTranslationAudioPolicy, LXX_EXTENDED_BOOKS } from "../translation-service.mjs";
import { BOOKS } from "../programme-365.mjs";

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
test("unverified Yoruba edition is visible but not selectable",()=>{
  assert.equal(getTranslationOptions().find(item=>item.id==="YOR").selectable,false);
});
test("copyrighted API editions do not enter native background audio",()=>{
  for(const id of ["NLT","AMP","MSG"])assert.equal(getTranslationAudioPolicy(id).allowed,false);
  assert.equal(getTranslationAudioPolicy("KJV").allowed,true);
});
