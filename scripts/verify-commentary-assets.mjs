import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import { BOOKS } from "../src/data/programme-365.mjs";

const roots = [
  path.resolve("www/offline-library/commentaries"),
  path.resolve("android/app/src/main/assets/public/offline-library/commentaries")
];
const specs = [
  { slug:"john-gill", expectedBooks:66, expectedChapters:1189, allowMissing:false },
  { slug:"matthew-henry", expectedBooks:65, expectedChapters:1166, allowMissing:true }
];
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

for (const root of roots) {
  let report = [];
  for (const spec of specs) {
    const directory = path.join(root,spec.slug);
    const names = (await readdir(directory)).filter(name=>name.endsWith(".json.gz")).sort();
    if(names.length!==spec.expectedBooks) throw new Error(root+": "+spec.slug+" expected "+spec.expectedBooks+" book archives, found "+names.length);
    let chapterCount=0;
    const missing=[];
    for(const book of BOOKS.filter(row=>!(spec.slug==="matthew-henry"&&row[3]==="SNG"))){
      const name=book[3]+".json.gz";
      if(!names.includes(name)) throw new Error(root+": "+spec.slug+" is missing the "+name+" archive.");
      const bytes=await readFile(path.join(directory,name));
      let pack;
      try{pack=JSON.parse(gunzipSync(bytes).toString("utf8"));}
      catch(error){throw new Error(root+": "+spec.slug+"/"+name+" failed gzip/JSON validation: "+error.message);}
      for(let chapter=1;chapter<=book[2];chapter++){
        const payload=pack?.[String(chapter)];
        if(!payload?.chapter){
          missing.push(book[3]+" "+chapter);
          continue;
        }
        if(!Array.isArray(payload.chapter.content)) throw new Error(root+": "+spec.slug+" "+book[3]+" "+chapter+" has invalid chapter content.");
        chapterCount++;
      }
    }
    if(chapterCount!==spec.expectedChapters) throw new Error(root+": "+spec.slug+" expected "+spec.expectedChapters+" packaged chapters, found "+chapterCount+". Missing: "+missing.join(", "));
    if(!spec.allowMissing&&missing.length) throw new Error(root+": "+spec.slug+" has missing chapters: "+missing.join(", "));
    report.push({slug:spec.slug,books:names.length,chapters:chapterCount,missingChapters:missing});
  }
  console.log(JSON.stringify({verifiedRoot:root,commentaries:report},null,2));
}
for(const spec of specs){
  for(const book of BOOKS.filter(row=>!(spec.slug==="matthew-henry"&&row[3]==="SNG"))){
    const web=await readFile(path.join(roots[0],spec.slug,book[3]+".json.gz"));
    const android=await readFile(path.join(roots[1],spec.slug,book[3]+".json.gz"));
    if(sha(web)!==sha(android)) throw new Error("Android asset differs from verified web pack: "+spec.slug+"/"+book[3]+".json.gz");
  }
}
console.log("All commentary archives are present, integrity-checked and byte-identical in the Android project.");
