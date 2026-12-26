import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import path from "node:path";

const source=path.resolve(process.argv[2]||"pwa-source/offline-library");
const destination=path.resolve(process.argv[3]||"www/offline-library/bible");
const manifestPath=path.join(source,"manifest.json");
const manifest=JSON.parse(await readFile(manifestPath,"utf8"));
manifest.bibles=(Array.isArray(manifest.bibles)?manifest.bibles:[]).filter(id=>!["YOR","OYCB"].includes(id));
const expected=["BSB","WEY","LXX","LXXEXT","IBO","LSG","OST","BLI","HAU","HEB","GRK","LAT"];
const declared=new Set(Array.isArray(manifest.bibles)?manifest.bibles:[]);
if(!expected.every(id=>declared.has(id)))throw new Error("PWA offline manifest does not declare the full audited Hybrid pack set.");
await mkdir(destination,{recursive:true});
const summary=[];
for(const id of expected){
  const from=path.join(source,"bible",id);
  const names=(await readdir(from)).filter(name=>name.endsWith(".json.gz")).sort();
  if(!names.length)throw new Error(id+" has no compressed chapter files.");
  let chapters=0,verses=0;
  for(const name of names){
    const bytes=await readFile(path.join(from,name));
    const pack=JSON.parse(gunzipSync(bytes).toString("utf8"));
    if(!pack||typeof pack!=="object"||Array.isArray(pack))throw new Error(id+"/"+name+" is not a chapter map.");
    for(const [chapter,rows] of Object.entries(pack)){
      if(!/^\d+$/.test(chapter)||!Array.isArray(rows)||!rows.length)throw new Error(id+"/"+name+" has an invalid chapter "+chapter+".");
      if(!rows.every(row=>Number(row.verse)>0&&typeof row.text==="string"))throw new Error(id+"/"+name+" chapter "+chapter+" contains an invalid verse record.");
      chapters++;verses+=rows.length;
    }
  }
  await cp(from,path.join(destination,id),{recursive:true});
  summary.push({id,books:names.length,chapters,verses});
  console.log(id+": copied "+names.length+" books, "+chapters+" chapters, "+verses+" verses.");
}
await writeFile(path.join(path.dirname(destination),"pwa-resource-manifest.json"),JSON.stringify(manifest,null,2));
console.log("Imported audited PWA translation packs:",summary);
