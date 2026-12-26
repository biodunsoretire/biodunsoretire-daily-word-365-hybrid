import test from "node:test";
import assert from "node:assert/strict";
import { loadBsbParagraphMap, resetBsbParagraphMapCacheForTests } from "./paragraph-reference-loader.mjs";

test("BSB paragraph map loader validates and caches the generated structure map", async () => {
  resetBsbParagraphMapCacheForTests();
  let calls=0;
  const fetchMock=async path=>{
    calls++;
    assert.equal(path,"./data/generated/bsb-paragraph-map.json");
    return {ok:true,json:async()=>({schemaVersion:1,referenceEdition:"BSB",books:{GEN:{"1":[4]}}})};
  };
  const first=await loadBsbParagraphMap(fetchMock);
  const second=await loadBsbParagraphMap(fetchMock);
  assert.equal(first,second);
  assert.equal(calls,1);
  assert.deepEqual(first.books.GEN["1"],[4]);
  resetBsbParagraphMapCacheForTests();
});

test("BSB paragraph map loader rejects invalid maps and permits retry", async () => {
  resetBsbParagraphMapCacheForTests();
  await assert.rejects(loadBsbParagraphMap(async()=>({ok:true,json:async()=>({schemaVersion:2})})),/invalid structure/);
  const valid=await loadBsbParagraphMap(async()=>({ok:true,json:async()=>({schemaVersion:1,referenceEdition:"BSB",books:{}})}));
  assert.equal(valid.referenceEdition,"BSB");
  resetBsbParagraphMapCacheForTests();
});
