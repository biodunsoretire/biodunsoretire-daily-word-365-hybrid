import { readdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { gunzipSync } from "node:zlib";

const root=resolve(process.argv[2] || "../bible-study-app/offline-library");
const bibleRoot=join(root,"bible");
const editions=await readdir(bibleRoot,{withFileTypes:true});
const report=[];
let malformed=0;

for(const edition of editions.filter(item=>item.isDirectory())){
  const dir=join(bibleRoot,edition.name);
  const files=(await readdir(dir)).filter(name=>name.endsWith(".json.gz")||name.endsWith(".json"));
  const fieldKeys=new Set();
  const stats={edition:edition.name,books:0,chapters:0,verses:0,paragraphStarts:0,midChapterParagraphStarts:0,chaptersWithMultipleParagraphs:0,headings:0,chaptersWithMarkers:0,chaptersWithoutMarkers:0,malformed:[]};
  for(const file of files){
    let pack;
    try{
      const bytes=await readFile(join(dir,file));
      pack=JSON.parse(file.endsWith(".gz")?gunzipSync(bytes).toString("utf8"):bytes.toString("utf8"));
    }catch(error){stats.malformed.push(file+": "+error.message);malformed++;continue;}
    if(!pack||typeof pack!=="object"||Array.isArray(pack)){stats.malformed.push(file+": invalid book pack");malformed++;continue;}
    stats.books++;
    for(const [chapter,rows] of Object.entries(pack)){
      if(!/^\d+$/.test(chapter))continue;
      if(!Array.isArray(rows)){stats.malformed.push(file+" chapter "+chapter+": verses are not an array");malformed++;continue;}
      stats.chapters++;
      let starts=0;
      for(const [verseIndex,verse] of rows.entries()){
        if(!verse||verse.verse===undefined||typeof verse.text!=="string"){stats.malformed.push(file+" chapter "+chapter+": invalid verse record");malformed++;continue;}
        stats.verses++;
        for(const key of Object.keys(verse))fieldKeys.add(key);
        if(verse.paragraphStart===true){starts++;stats.paragraphStarts++;if(verseIndex>0)stats.midChapterParagraphStarts++;}
        if(typeof verse.sectionHeading==="string"&&verse.sectionHeading.trim())stats.headings++;
      }
      if(starts){stats.chaptersWithMarkers++;}else{stats.chaptersWithoutMarkers++;}
      if(starts>1)stats.chaptersWithMultipleParagraphs++;
    }
  }
  stats.verseFieldKeys=[...fieldKeys].sort();
  stats.markerCoveragePercent=stats.verses?Number((stats.paragraphStarts/stats.verses*100).toFixed(2)):0;
  stats.midChapterMarkerPercent=stats.verses?Number((stats.midChapterParagraphStarts/stats.verses*100).toFixed(2)):0;
  report.push(stats);
}
console.log(JSON.stringify({source:root,editions:report,malformedTotal:malformed},null,2));
if(!report.length)throw new Error("No translation folders were found at "+bibleRoot);
if(malformed)process.exitCode=1;
