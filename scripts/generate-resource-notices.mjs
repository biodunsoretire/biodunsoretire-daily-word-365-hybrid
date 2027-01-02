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
const studyRegistry=JSON.parse(await readFile(path.resolve("src/data/study-resource-provenance.json"),"utf8"));
if(!Array.isArray(studyRegistry.resources)||studyRegistry.resources.length!==5)throw new Error("Study-resource provenance register must contain the five reviewed study resources.");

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

const studyResources=[];
for(const resource of studyRegistry.resources){
  const item={...resource};
  if(resource.delivery==="bundled"){
    const relative=resource.asset.replace(/^offline-library\//,"");
    const full=path.join(outputRoot,relative);
    const bytes=await readFile(full);
    const entries=JSON.parse(bytes.toString("utf8"));
    if(!Array.isArray(entries)||entries.length!==resource.expectedEntries)throw new Error("Study lexicon entry-count mismatch: "+resource.id);
    const hebrew=entries.filter(entry=>String(entry.topic||"").toUpperCase().startsWith("H")).length;
    const greek=entries.filter(entry=>String(entry.topic||"").toUpperCase().startsWith("G")).length;
    if(hebrew!==resource.expectedHebrewEntries||greek!==resource.expectedGreekEntries)throw new Error("Study lexicon language-count mismatch: "+resource.id);
    item.packaged={asset:resource.asset,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex"),entries:entries.length,hebrewEntries:hebrew,greekEntries:greek};
  }
  if(resource.sourceLock){
    const lock=JSON.parse(await readFile(path.resolve(resource.sourceLock),"utf8"));
    if(resource.id==="WEBSTER1828"){
      if(lock.source.files.length!==lock.source.expectedFileCount||lock.source.files.length!==14)throw new Error("Webster source-lock count mismatch.");
      item.immutableSource={commit:lock.source.commit,fileCount:lock.source.files.length,files:lock.source.files};
    }else if(resource.id==="ISBE1915"){
      item.immutableSource={
        articles:{path:lock.digitalSource.articles.path,commit:lock.digitalSource.articles.commit,gitBlobSha:lock.digitalSource.articles.gitBlobSha},
        headings:{path:lock.digitalSource.headings.path,commit:lock.digitalSource.headings.commit,gitBlobSha:lock.digitalSource.headings.gitBlobSha},
        edition:lock.edition
      };
    }
  }
  if(resource.priorCompletePack){
    const lock=JSON.parse(await readFile(path.resolve(resource.priorCompletePack.sourceLock),"utf8"));
    const key=resource.id==="MATTHEW-HENRY"?"matthew-henry":"john-gill";
    const prior=lock.commentaries[key];
    if(!prior)throw new Error("Previously verified commentary source lock is missing: "+resource.id);
    item.priorCompletePack={...resource.priorCompletePack,packagedDirectoryTreeSha:prior.packagedDirectoryTreeSha,verifiedSourceCommit:prior.verifiedSourceCommit,verifiedLicenseUrl:prior.verifiedLicenseUrl,verifiedByWorkflowRun:lock.verifiedByWorkflowRun};
  }
  studyResources.push(item);
}
const manifest={schemaVersion:3,generatedBy:"scripts/generate-resource-notices.mjs",releaseGates:registry.releaseGates||[],editions:registry.editions.map(({id,name,language,coverage,source,sourceUrl,licence,licenceUrl,rightsStatus,delivery,attribution,changes})=>({id,name,language,coverage,source,sourceUrl,licence,licenceUrl,rightsStatus,delivery,attribution,changes})),resources,studyResources};
await mkdir(outputRoot,{recursive:true});
await writeFile(path.join(outputRoot,"resource-manifest.json"),JSON.stringify(manifest,null,2)+"\n");
const totals=new Map();
for(const item of resources){
  const total=totals.get(item.translationId)||{books:0,chapters:0,verses:0};
  total.books++;total.chapters+=item.coverage.chapters;total.verses+=item.coverage.verses;totals.set(item.translationId,total);
}
const lines=[
"# Scripture and study resource notices",
"",
"> Generated from src/data/translation-provenance.json, src/data/study-resource-provenance.json, and actual packaged assets. File hashes and coverage describe this build, not a grant of rights.",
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

lines.push("## Study resources: dictionaries, encyclopaedia, commentaries and lexicons","","| Resource | Delivery | Licence / rights notice | Provenance |","|---|---|---|---|");
for(const item of studyResources){
  lines.push("| "+item.name+" | "+item.delivery+" | "+item.licence+" | "+item.sourceUrl+" |");
  lines.push("","### "+item.name,"",
    "- Rights status: "+item.rightsStatus,
    "- Required attribution: "+item.attribution,
    "- Changes / implementation: "+item.changes
  );
  if(item.packaged)lines.push("- Packaged asset: "+item.packaged.asset+" ("+item.packaged.bytes+" bytes; SHA-256 "+item.packaged.sha256+"; "+item.packaged.entries+" entries: "+item.packaged.hebrewEntries+" Hebrew and "+item.packaged.greekEntries+" Greek).");
  if(item.immutableSource?.commit)lines.push("- Immutable source commit: "+item.immutableSource.commit+"; source files: "+item.immutableSource.fileCount+".");
  if(item.immutableSource?.articles)lines.push("- ISBE article archive: "+item.immutableSource.articles.commit+" / blob "+item.immutableSource.articles.gitBlobSha+"; headings index: "+item.immutableSource.headings.commit+" / blob "+item.immutableSource.headings.gitBlobSha+".");
  if(item.priorCompletePack)lines.push("- Previously verified complete pack: "+item.priorCompletePack.books+" books / "+item.priorCompletePack.chapters+" chapters; source commit "+item.priorCompletePack.verifiedSourceCommit+"; immutable packaged tree "+item.priorCompletePack.packagedDirectoryTreeSha+"; verification workflow run "+item.priorCompletePack.verifiedByWorkflowRun+".");
  if(item.currentApiCoverage)lines.push("- Current API catalogue coverage: "+item.currentApiCoverage.books+" books / "+item.currentApiCoverage.chapters+" chapters; current content SHA-256 "+item.currentApiSha256+".");
  lines.push("");
}
lines.push("The previously cleared rights/edition decisions above are carried forward from the earlier resource audit and PR #54. Runtime delivery and content identity are reported separately: a live API cache is not the same as a pinned, complete offline pack. A missing binary asset in this build does not reverse the prior clearance; it means the resource is fetched at runtime or belongs to a separately validated implementation branch.","");
lines.push("## Packaged resource file inventory","","| Translation | Book ID | Format | Chapters | Verses | Bytes | SHA-256 |","|---|---|---:|---:|---:|---:|---|");
for(const item of resources)lines.push("| "+item.translationId+" | "+item.book+" | "+item.format+" | "+item.coverage.chapters+" | "+item.coverage.verses+" | "+item.bytes+" | `"+item.sha256+"` |");
lines.push("","## Release safeguards","","- Rights status `conditional` or `restricted` is not a redistribution clearance.","- API.Bible and HelloAO text must remain governed by the active edition/account permissions; cached chapters do not imply full-book redistribution rights.","- The LXX pack has mixed source/licence components. Keep Swete and eBible supplements separately attributed.","- A resource checksum proves file identity only; it does not prove copyright ownership or licence compliance.","- Confirm territorial rights for WEY before public redistribution and preserve the source-specific notices.","");
await writeFile(path.join(outputRoot,"RESOURCE-NOTICES.md"),lines.join("\n"));
console.log("Generated resource manifest and notices: "+resources.length+" files across "+totals.size+" translation IDs.");
for(const [id,total] of totals)console.log(id+": "+total.books+" books, "+total.chapters+" chapters, "+total.verses+" verses");
