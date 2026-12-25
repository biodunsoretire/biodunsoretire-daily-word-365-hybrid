import { createHash } from "node:crypto";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import { TRANSLATIONS } from "../src/data/translation-catalogue.mjs";

const bibleRoot=path.resolve(process.argv[2]||"www/offline-library/bible");
const outputRoot=path.resolve(process.argv[3]||"www/offline-library");
const registryPath=path.resolve("src/data/translation-provenance.json");
const registry=JSON.parse(await readFile(registryPath,"utf8"));
const catalogueIds=new Set(TRANSLATIONS.map(item=>item.id));
const registryIds=new Set(registry.editions.map(item=>item.id));
const missing=[...catalogueIds].filter(id=>!registryIds.has(id));
const extra=[...registryIds].filter(id=>!catalogueIds.has(id));
if(missing.length||extra.length)throw new Error("Translation provenance/catalogue mismatch. Missing: "+missing.join(", ")+"; extra: "+extra.join(", "));
const byId=new Map(registry.editions.map(item=>[item.id,item]));
const files=[];
async function walk(dir){
  let entries;
  try{entries=await readdir(dir,{withFileTypes:true});}catch(error){if(error.code==="ENOENT")return;throw error;}
  for(const entry of entries){
    const full=path.join(dir,entry.name);
    if(entry.isDirectory())await walk(full);
    else if(entry.isFile()&&entry.name!=="verse-counts.json"&&(entry.name.endsWith(".json")||entry.name.endsWith(".json.gz")))files.push(full);
  }
}
await walk(bibleRoot);
const resources=[];
for(const file of files.sort()){
  const relative=path.relative(bibleRoot,file).split(path.sep).join("/");
  const parts=relative.split("/");
  const translationId=parts[0];
  const edition=byId.get(translationId);
  if(!edition)continue;
  const bytes=await readFile(file);
  const jsonBytes=file.endsWith(".json.gz")?gunzipSync(bytes):bytes;
  const pack=JSON.parse(jsonBytes.toString("utf8"));
  if(!pack||typeof pack!=="object"||Array.isArray(pack))throw new Error("Invalid Scripture pack: "+relative);
  const chapters=Object.entries(pack).filter(([key])=>/^\d+$/.test(key));
  if(!chapters.length)throw new Error("No numeric chapters in Scripture pack: "+relative);
  let verseCount=0;
  for(const [chapter,rows] of chapters){
    if(!Array.isArray(rows)||!rows.length||!rows.every(row=>row&&Number(row.verse)>0&&typeof row.text==="string"))throw new Error("Invalid verse data in "+relative+" chapter "+chapter);
    verseCount+=rows.length;
  }
  const book=path.basename(file).replace(/\.json(?:\.gz)?$/,"");
  resources.push({
    id:translationId+"-"+book,translationId,edition:edition.name,language:edition.language,
    book,coverage:{chapters:chapters.length,verses:verseCount},format:file.endsWith(".gz")?"gzip-json":"json",
    asset:"offline-library/bible/"+relative,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex"),
    source:edition.source,sourceUrl:edition.sourceUrl,licence:edition.licence,licenceUrl:edition.licenceUrl,
    rightsStatus:edition.rightsStatus,attribution:edition.attribution,changes:edition.changes
  });
}
const manifest={schemaVersion:2,generatedBy:"scripts/generate-resource-notices.mjs",releaseGates:registry.releaseGates||[],editions:registry.editions.map(({id,name,language,coverage,source,sourceUrl,licence,licenceUrl,rightsStatus,delivery,attribution,changes})=>({id,name,language,coverage,source,sourceUrl,licence,licenceUrl,rightsStatus,delivery,attribution,changes})),resources};
await mkdir(outputRoot,{recursive:true});
await writeFile(path.join(outputRoot,"resource-manifest.json"),JSON.stringify(manifest,null,2)+"\n");
const totals=new Map();
for(const item of resources){
  const total=totals.get(item.translationId)||{books:0,chapters:0,verses:0};
  total.books++;total.chapters+=item.coverage.chapters;total.verses+=item.coverage.verses;totals.set(item.translationId,total);
}
const lines=[
"# Scripture resource notices",
"",
"> Generated from `src/data/translation-provenance.json` and the actual packaged Bible assets. File hashes and coverage below describe this build's files, not a grant of rights.",
"",
"## Edition notices",
""
];
for(const edition of registry.editions){
  const total=totals.get(edition.id);
  lines.push("### "+edition.id+" — "+edition.name,"",
    "- Language: "+edition.language,
    "- Coverage declared by source register: "+edition.coverage,
    "- Delivery: "+edition.delivery,
    "- Source: "+edition.source+" ("+edition.sourceUrl+")",
    "- Licence: "+edition.licence+" ("+edition.licenceUrl+")",
    "- Rights status: "+edition.rightsStatus,
    "- Required attribution: "+edition.attribution,
    "- Changes / restrictions: "+edition.changes,
    "- Packaged files in this build: "+(total?total.books+" books, "+total.chapters+" chapters, "+total.verses+" verse records.":"No bundled Bible text file; API/cache or derived behaviour only."),
    ""
  );
}
lines.push("## Packaged resource file inventory","","| Translation | Book ID | Format | Chapters | Verses | Bytes | SHA-256 |","|---|---|---:|---:|---:|---:|---|");
for(const item of resources)lines.push("| "+item.translationId+" | "+item.book+" | "+item.format+" | "+item.coverage.chapters+" | "+item.coverage.verses+" | "+item.bytes+" | `"+item.sha256+"` |");
lines.push("","## Release safeguards","","- Rights status `conditional` or `restricted` is not a redistribution clearance.","- API.Bible and HelloAO text must remain governed by the active edition/account permissions; cached chapters do not imply full-book redistribution rights.","- The LXX pack has mixed source/licence components. Keep Swete and eBible supplements separately attributed.","- A resource checksum proves file identity only; it does not prove copyright ownership or licence compliance.","- Confirm territorial rights for WEY before public redistribution and preserve the source-specific notices.","");
await writeFile(path.join(outputRoot,"RESOURCE-NOTICES.md"),lines.join("\n"));
console.log("Generated resource manifest and notices: "+resources.length+" files across "+totals.size+" translation IDs.");
for(const [id,total] of totals)console.log(id+": "+total.books+" books, "+total.chapters+" chapters, "+total.verses+" verses");
