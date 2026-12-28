// Ported from the established Daily Word 365 PWA programme data.
// Source repository: biodunsoretire/bible-study-app
// Source commit: f40bfe6f6c471c04be852ea0c53c5ef7efe9dfae
// Keep this data authoritative; do not independently re-create week/day mappings.

export const BOOKS = [
  [1,"Genesis",50,"GEN"],[2,"Exodus",40,"EXO"],[3,"Leviticus",27,"LEV"],[4,"Numbers",36,"NUM"],[5,"Deuteronomy",34,"DEU"],
  [6,"Joshua",24,"JOS"],[7,"Judges",21,"JDG"],[8,"Ruth",4,"RUT"],[9,"1 Samuel",31,"1SA"],[10,"2 Samuel",24,"2SA"],
  [11,"1 Kings",22,"1KI"],[12,"2 Kings",25,"2KI"],[13,"1 Chronicles",29,"1CH"],[14,"2 Chronicles",36,"2CH"],[15,"Ezra",10,"EZR"],
  [16,"Nehemiah",13,"NEH"],[17,"Esther",10,"EST"],[18,"Job",42,"JOB"],[19,"Psalms",150,"PSA"],[20,"Proverbs",31,"PRO"],
  [21,"Ecclesiastes",12,"ECC"],[22,"Song of Solomon",8,"SNG"],[23,"Isaiah",66,"ISA"],[24,"Jeremiah",52,"JER"],[25,"Lamentations",5,"LAM"],
  [26,"Ezekiel",48,"EZK"],[27,"Daniel",12,"DAN"],[28,"Hosea",14,"HOS"],[29,"Joel",3,"JOL"],[30,"Amos",9,"AMO"],
  [31,"Obadiah",1,"OBA"],[32,"Jonah",4,"JON"],[33,"Micah",7,"MIC"],[34,"Nahum",3,"NAM"],[35,"Habakkuk",3,"HAB"],
  [36,"Zephaniah",3,"ZEP"],[37,"Haggai",2,"HAG"],[38,"Zechariah",14,"ZEC"],[39,"Malachi",4,"MAL"],[40,"Matthew",28,"MAT"],
  [41,"Mark",16,"MRK"],[42,"Luke",24,"LUK"],[43,"John",21,"JHN"],[44,"Acts",28,"ACT"],[45,"Romans",16,"ROM"],
  [46,"1 Corinthians",16,"1CO"],[47,"2 Corinthians",13,"2CO"],[48,"Galatians",6,"GAL"],[49,"Ephesians",6,"EPH"],[50,"Philippians",4,"PHP"],
  [51,"Colossians",4,"COL"],[52,"1 Thessalonians",5,"1TH"],[53,"2 Thessalonians",3,"2TH"],[54,"1 Timothy",6,"1TI"],[55,"2 Timothy",4,"2TI"],
  [56,"Titus",3,"TIT"],[57,"Philemon",1,"PHM"],[58,"Hebrews",13,"HEB"],[59,"James",5,"JAS"],[60,"1 Peter",5,"1PE"],
  [61,"2 Peter",3,"2PE"],[62,"1 John",5,"1JN"],[63,"2 John",1,"2JN"],[64,"3 John",1,"3JN"],[65,"Jude",1,"JUD"],[66,"Revelation",22,"REV"]
];
// Lightweight English-canon verse counts let the navigator open its verse grid
// immediately; loaded translation data replaces these provisional counts.
const READER_VERSE_COUNTS = {"GEN":[31,25,24,26,32,22,24,22,29,32,32,20,18,24,21,16,27,33,38,18,34,24,20,67,34,35,46,22,35,43,55,32,20,31,29,43,36,30,23,23,57,38,34,34,28,34,31,22,33,26],"EXO":[22,25,22,31,23,30,25,32,35,29,10,51,22,31,27,36,16,27,25,26,36,31,33,18,40,37,21,43,46,38,18,35,23,35,35,38,29,31,43,38],"LEV":[17,16,17,35,19,30,38,36,24,20,47,8,59,57,33,34,16,30,37,27,24,33,44,23,55,46,34],"NUM":[54,34,51,49,31,27,89,26,23,36,35,16,33,45,41,50,13,32,22,29,35,41,30,25,18,65,23,31,40,16,54,42,56,29,34,13],"DEU":[46,37,29,49,33,25,26,20,29,22,32,32,18,29,23,22,20,22,21,20,23,30,25,22,19,19,26,68,29,20,30,52,29,12],"JOS":[18,24,17,24,15,27,26,35,27,43,23,24,33,15,63,10,18,28,51,9,45,34,16,33],"JDG":[36,23,31,24,31,40,25,35,57,18,40,15,25,20,20,31,13,31,30,48,25],"RUT":[22,23,18,22],"1SA":[28,36,21,22,12,21,17,22,27,27,15,25,23,52,35,23,58,30,24,42,15,23,29,22,44,25,12,25,11,31,13],"2SA":[27,32,39,12,25,23,29,18,13,19,27,31,39,33,37,23,29,33,43,26,22,51,39,25],"1KI":[53,46,28,34,18,38,51,66,28,29,43,33,34,31,34,34,24,46,21,43,29,53],"2KI":[18,25,27,44,27,33,20,29,37,36,21,21,25,29,38,20,41,37,37,21,26,20,37,20,30],"1CH":[54,55,24,43,26,81,40,40,44,14,47,40,14,17,29,43,27,17,19,8,30,19,32,31,31,32,34,21,30],"2CH":[17,18,17,22,14,42,22,18,31,19,23,16,22,15,19,14,19,34,11,37,20,12,21,27,28,23,9,27,36,27,21,33,25,33,27,23],"EZR":[11,70,13,24,17,22,28,36,15,44],"NEH":[11,20,32,23,19,19,73,18,38,39,36,47,31],"EST":[22,23,15,17,14,14,10,17,32,3],"JOB":[22,13,26,21,27,30,21,22,35,22,20,25,28,22,35,22,16,21,29,29,34,30,17,25,6,14,23,28,25,31,40,22,33,37,16,33,24,41,30,24,34,17],"PSA":[6,12,8,8,12,10,17,9,20,18,7,8,6,7,5,11,15,50,14,9,13,31,6,10,22,12,14,9,11,12,24,11,22,22,28,12,40,22,13,17,13,11,5,26,17,11,9,14,20,23,19,9,6,7,23,13,11,11,17,12,8,12,11,10,13,20,7,35,36,5,24,20,28,23,10,12,20,72,13,19,16,8,18,12,13,17,7,18,52,17,16,15,5,23,11,13,12,9,9,5,8,28,22,35,45,48,43,13,31,7,10,10,9,8,18,19,2,29,176,7,8,9,4,8,5,6,5,6,8,8,3,18,3,3,21,26,9,8,24,13,10,7,12,15,21,10,20,14,9,6],"PRO":[33,22,35,27,23,35,27,36,18,32,31,28,25,35,33,33,28,24,29,30,31,29,35,34,28,28,27,28,27,33,31],"ECC":[18,26,22,16,20,12,29,17,18,20,10,14],"SNG":[17,17,11,16,16,13,13,14],"ISA":[31,22,26,6,30,13,25,22,21,34,16,6,22,32,9,14,14,7,25,6,17,25,18,23,12,21,13,29,24,33,9,20,24,17,10,22,38,22,8,31,29,25,28,28,25,13,15,22,26,11,23,15,12,17,13,12,21,14,21,22,11,12,19,12,25,24],"JER":[19,37,25,31,31,30,34,22,26,25,23,17,27,22,21,21,27,23,15,18,14,30,40,10,38,24,22,17,32,24,40,44,26,22,19,32,21,28,18,16,18,22,13,30,5,28,7,47,39,46,64,34],"LAM":[22,22,66,22,22],"EZK":[28,10,27,17,17,14,27,18,11,22,25,28,23,23,8,63,24,32,14,49,32,31,49,27,17,21,36,26,21,26,18,32,33,31,15,38,28,23,29,49,26,20,27,31,25,24,23,35],"DAN":[21,49,30,37,31,28,28,27,27,21,45,13],"HOS":[11,23,5,19,15,11,16,14,17,15,12,14,16,9],"JOL":[20,32,21],"AMO":[15,16,15,13,27,14,17,14,15],"OBA":[21],"JON":[17,10,10,11],"MIC":[16,13,12,13,15,16,20],"NAM":[15,13,19],"HAB":[17,20,19],"ZEP":[18,15,20],"HAG":[15,23],"ZEC":[21,13,10,14,11,15,14,23,17,12,17,14,9,21],"MAL":[14,17,18,6],"MAT":[25,23,17,25,48,34,29,34,38,42,30,50,58,36,39,28,27,35,30,34,46,46,39,51,46,75,66,20],"MRK":[45,28,35,41,43,56,37,38,50,52,33,44,37,72,47,20],"LUK":[80,52,38,44,39,49,50,56,62,42,54,59,35,35,32,31,37,43,48,47,38,71,56,53],"JHN":[51,25,36,54,47,71,53,59,41,42,57,50,38,31,27,33,26,40,42,31,25],"ACT":[26,47,26,37,42,15,60,40,43,48,30,25,52,28,41,40,34,28,41,38,40,30,35,27,27,32,44,31],"ROM":[32,29,31,25,21,23,25,39,33,21,36,21,14,23,33,27],"1CO":[31,16,23,21,13,20,40,13,27,33,34,31,13,40,58,24],"2CO":[24,17,18,18,21,18,16,24,15,18,33,21,14],"GAL":[24,21,29,31,26,18],"EPH":[23,22,21,32,33,24],"PHP":[30,30,21,23],"COL":[29,23,25,18],"1TH":[10,20,13,18,28],"2TH":[12,17,18],"1TI":[20,15,16,16,25,21],"2TI":[18,26,17,22],"TIT":[16,15,15],"PHM":[25],"HEB":[14,18,19,16,14,20,28,13,28,39,40,29,25],"JAS":[27,26,18,17,20],"1PE":[25,25,22,19,14],"2PE":[21,22,18],"1JN":[10,29,24,21,21],"2JN":[13],"3JN":[14],"JUD":[25],"REV":[20,29,22,11,14,17,17,13,21,11,19,17,18,20,8,21,18,24,21,15,27,21]};
export function getReaderVerseCount(bookId,chapterNo) {
  return Number(READER_VERSE_COUNTS[bookId]?.[Number(chapterNo)-1])||1;
}
const LXX_EXTENDED_BOOKS = [
  {id:"EST",name:"Esther (Greek, with Additions A–F)",chapters:[1,2,3,4,5,6,7,8,9,10],group:"Historical books"},
  {id:"1ES",name:"1 Esdras",chapters:[1,2,3,4,5,6,7,8,9],group:"Historical books"},
  {id:"JDT",name:"Judith",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],group:"Historical books"},
  {id:"TOB",name:"Tobit",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14],group:"Historical books"},
  {id:"1MA",name:"1 Maccabees",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16],group:"Historical books"},
  {id:"2MA",name:"2 Maccabees",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],group:"Historical books"},
  {id:"3MA",name:"3 Maccabees",chapters:[1,2,3,4,5,6,7],group:"Historical books"},
  {id:"4MA",name:"4 Maccabees",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],group:"Historical books"},
  {id:"WIS",name:"Wisdom of Solomon",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,16,17,18,19,20],group:"Wisdom books"},
  {id:"SIR",name:"Sirach (Ecclesiasticus)",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51],group:"Wisdom books"},
  {id:"PS2",name:"Psalms of Solomon",chapters:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],group:"Wisdom books"},
  {id:"PS151",name:"Psalm 151",chapters:[1],group:"Wisdom books"},
  {id:"BAR",name:"Baruch",chapters:[1,2,3,4,5],group:"Prophetic books"},
  {id:"LJE",name:"Letter of Jeremiah",chapters:[1],group:"Prophetic books"},
  {id:"ODE",name:"Odes",chapters:[1,2,3,5,6,7,8,9,10,11,12,13,14],group:"Other Greek collections"},
  {id:"SUS",name:"Susanna (Greek)",chapters:[1],group:"Other Greek collections"},
  {id:"DANOG",name:"Daniel (Old Greek)",chapters:[1,2,3,4,5,6,7,8,9,10,11,12],group:"Other Greek collections"},
  {id:"BEL",name:"Bel and the Dragon (Greek)",chapters:[1],group:"Other Greek collections"}
];
const LXX_EXTENDED_TOTAL_CHAPTERS = LXX_EXTENDED_BOOKS.reduce((sum,book)=>sum+book.chapters.length,0);

export const MONTHLY_PILLARS = [
  { title: "Month 1: Foundations of Faith & Creation", list: [
    ["Genesis",1,27],["Genesis",2,7],["Genesis",3,15],["Genesis",12,2],["Genesis",15,6],["Genesis",22,14],
    ["Exodus",3,14],["Exodus",12,13],["Exodus",14,14],["Exodus",20,3],["Deuteronomy",6,5],["Deuteronomy",8,3],
    ["Deuteronomy",28,1],["Deuteronomy",30,19],["John",1,1],["John",3,16],["John",14,6],["John",15,5],
    ["John",17,3],["Romans",3,23],["Romans",4,20],["Romans",5,8],["Romans",6,23],["Romans",8,1],
    ["Ephesians",1,3],["Ephesians",2,8],["Colossians",1,16],["Colossians",2,9],["Hebrews",1,3],["Hebrews",11,1],["Hebrews",12,2]
  ]},
  { title: "Month 2: Life, Character & Teaching of Jesus", list: [
    ["Matthew",5,16],["Matthew",6,33],["Matthew",7,7],["Matthew",13,44],["Matthew",16,16],["Matthew",18,20],
    ["Matthew",24,35],["Matthew",25,21],["Matthew",28,19],["Mark",1,17],["Mark",4,39],["Mark",10,45],
    ["Luke",4,18],["Luke",9,23],["Luke",10,19],["Luke",15,20],["Luke",18,1],["Luke",24,49],
    ["John",4,24],["John",6,35],["John",10,10],["John",11,25],["John",13,35],["John",16,33],
    ["John",20,29],["John",21,17],["Philippians",2,5],["1 John",1,9]
  ]},
  { title: "Month 3: The Holy Spirit & Birth of the Church", list: [
    ["Acts",1,8],["Acts",2,4],["Acts",3,6],["Acts",4,12],["Acts",5,29],["Acts",6,3],["Acts",8,29],
    ["Acts",9,15],["Acts",10,38],["Acts",11,26],["Acts",13,2],["Acts",14,22],["Acts",15,11],["Acts",16,31],
    ["Acts",17,28],["Acts",18,9],["Acts",19,2],["Acts",20,24],["Acts",26,18],["Acts",28,31],["Joel",2,28],
    ["Ezekiel",36,26],["Ezekiel",37,5],["John",7,38],["Romans",8,14],["1 Corinthians",2,12],
    ["1 Corinthians",12,7],["1 Corinthians",13,13],["1 Corinthians",14,1],["Galatians",5,22],["Ephesians",4,3]
  ]},
  { title: "Month 4: Prayer, Worship & Intimacy with God", list: [
    ["Psalms",1,2],["Psalms",8,4],["Psalms",16,11],["Psalms",19,1],["Psalms",23,1],["Psalms",24,3],
    ["Psalms",27,4],["Psalms",32,8],["Psalms",34,8],["Psalms",37,4],["Psalms",42,1],["Psalms",46,1],
    ["Psalms",51,10],["Psalms",63,1],["Psalms",84,10],["Psalms",90,12],["Psalms",91,1],["Psalms",100,4],
    ["Psalms",103,2],["Psalms",119,105],["Psalms",121,1],["Psalms",139,23],["Psalms",145,18],["Isaiah",6,8],
    ["Isaiah",40,31],["Isaiah",55,6],["Isaiah",58,11],["Luke",11,9],["James",5,16],["Revelation",4,11]
  ]},
  { title: "Month 5: Wisdom for Life, Family & Decisions", list: [
    ["Proverbs",1,7],["Proverbs",2,6],["Proverbs",3,5],["Proverbs",4,23],["Proverbs",5,21],["Proverbs",6,6],
    ["Proverbs",8,11],["Proverbs",9,10],["Proverbs",10,22],["Proverbs",11,14],["Proverbs",12,15],["Proverbs",13,20],
    ["Proverbs",14,12],["Proverbs",15,1],["Proverbs",16,3],["Proverbs",17,17],["Proverbs",18,10],["Proverbs",19,21],
    ["Proverbs",20,7],["Proverbs",21,21],["Proverbs",22,6],["Proverbs",23,17],["Proverbs",24,16],["Proverbs",25,28],
    ["Proverbs",27,17],["Proverbs",28,13],["Proverbs",29,18],["Proverbs",31,25],["Ecclesiastes",3,1],["Ecclesiastes",12,13],["James",1,5]
  ]},
  { title: "Month 6: Godly Leadership & Shepherding", list: [
    ["Exodus",18,21],["Numbers",11,29],["Numbers",13,30],["Numbers",14,24],["Joshua",1,8],["Joshua",24,15],
    ["1 Samuel",3,10],["1 Samuel",16,7],["1 Samuel",17,45],["2 Samuel",7,16],["2 Samuel",11,27],["2 Samuel",12,13],
    ["1 Kings",3,9],["1 Kings",18,21],["1 Kings",19,12],["Nehemiah",1,4],["Nehemiah",2,17],["Nehemiah",4,14],
    ["Nehemiah",6,3],["Ezekiel",34,15],["1 Timothy",3,1],["1 Timothy",4,12],["2 Timothy",2,15],["2 Timothy",4,2],
    ["Titus",1,9],["Titus",2,7],["1 Peter",5,2],["3 John",1,4],["Jude",1,20],["Revelation",2,10]
  ]},
  { title: "Month 7: Sound Doctrine & Grace", list: [
    ["Romans",1,16],["Romans",2,4],["Romans",7,25],["Romans",9,16],["Romans",10,9],["Romans",11,33],
    ["Romans",12,2],["Romans",13,1],["Romans",14,17],["Romans",15,13],["Galatians",1,10],["Galatians",2,20],
    ["Galatians",3,11],["Galatians",4,6],["Galatians",6,9],["Ephesians",3,20],["Ephesians",5,18],["Colossians",3,16],
    ["Colossians",4,6],["Hebrews",2,18],["Hebrews",3,14],["Hebrews",4,16],["Hebrews",5,14],["Hebrews",6,1],
    ["Hebrews",7,25],["Hebrews",8,10],["Hebrews",9,14],["Hebrews",10,23],["Hebrews",13,8],["1 John",2,15],["1 John",3,1]
  ]},
  { title: "Month 8: Holiness, Integrity & Maturity", list: [
    ["Leviticus",19,2],["Job",1,21],["Job",2,10],["Job",38,4],["Job",42,5],["Psalms",15,1],
    ["Psalms",25,4],["Psalms",112,1],["Daniel",1,8],["Daniel",3,17],["Daniel",6,10],["Micah",6,8],
    ["Matthew",23,23],["1 Corinthians",3,16],["1 Corinthians",6,19],["1 Corinthians",9,24],["1 Corinthians",10,13],["1 Corinthians",11,26],
    ["2 Corinthians",4,16],["2 Corinthians",5,17],["2 Corinthians",6,14],["2 Corinthians",7,1],["Philippians",1,6],["Philippians",3,14],
    ["Philippians",4,8],["1 Thessalonians",4,3],["1 Thessalonians",5,16],["James",2,17],["James",3,17],["James",4,7],["1 Peter",2,9]
  ]},
  { title: "Month 9: Spiritual Warfare & Perseverance", list: [
    ["Genesis",39,9],["Genesis",45,5],["Genesis",50,20],["2 Chronicles",20,15],["Esther",4,14],["Psalms",2,8],
    ["Psalms",18,2],["Psalms",35,1],["Psalms",91,4],["Psalms",118,17],["Psalms",124,8],["Isaiah",41,10],
    ["Isaiah",43,2],["Isaiah",54,17],["Jeremiah",1,8],["Jeremiah",29,11],["Zechariah",4,6],["Matthew",4,4],
    ["Luke",22,32],["2 Corinthians",10,4],["2 Corinthians",11,30],["2 Corinthians",12,9],["Ephesians",6,11],["1 Peter",3,15],
    ["1 Peter",4,12],["2 Peter",1,3],["2 Peter",2,9],["1 John",4,4],["1 John",5,4],["Revelation",12,11]
  ]},
  { title: "Month 10: Evangelism, Missions & Compassion", list: [
    ["Genesis",18,19],["Jonah",1,17],["Jonah",2,9],["Jonah",3,10],["Jonah",4,11],["Isaiah",52,7],
    ["Isaiah",53,5],["Isaiah",60,1],["Isaiah",61,1],["Jeremiah",20,9],["Ezekiel",3,17],["Ezekiel",33,11],
    ["Matthew",9,37],["Matthew",10,8],["Matthew",22,37],["Mark",5,19],["Mark",16,15],["Luke",14,23],
    ["Luke",19,10],["John",9,25],["John",12,32],["Romans",10,14],["Romans",16,20],["1 Corinthians",1,18],
    ["1 Corinthians",15,58],["2 Corinthians",5,20],["2 Corinthians",8,9],["2 Corinthians",9,8],["Philemon",1,6],["2 Peter",3,9],["Revelation",7,9]
  ]},
  { title: "Month 11: Prophetic Hope, Justice & Revival", list: [
    ["2 Chronicles",7,14],["Ezra",7,10],["Ezra",9,8],["Isaiah",1,18],["Isaiah",2,2],["Isaiah",9,6],
    ["Isaiah",11,2],["Isaiah",35,4],["Isaiah",65,17],["Jeremiah",31,3],["Jeremiah",33,3],["Hosea",6,1],
    ["Hosea",14,4],["Amos",5,24],["Habakkuk",2,14],["Habakkuk",3,17],["Haggai",1,8],["Haggai",2,9],
    ["Zechariah",8,16],["Zechariah",12,10],["Malachi",3,10],["Malachi",4,2],["Matthew",24,14],["1 Thessalonians",4,16],
    ["2 Thessalonians",1,7],["2 Thessalonians",2,15],["2 Thessalonians",3,3],["Revelation",1,8],["Revelation",19,16],["Revelation",20,6]
  ]},
  { title: "Month 12: Finishing Strong & Eternal Perspective", list: [
    ["Genesis",28,15],["Deuteronomy",31,6],["Deuteronomy",34,9],["1 Chronicles",29,11],["Psalms",33,12],["Psalms",67,1],
    ["Psalms",73,26],["Psalms",96,3],["Psalms",107,20],["Psalms",133,1],["Psalms",146,5],["Psalms",150,6],
    ["Proverbs",30,5],["Isaiah",26,3],["Isaiah",49,16],["Daniel",9,19],["Daniel",12,3],["Luke",1,37],
    ["Luke",2,14],["John",1,14],["John",17,20],["Acts",20,32],["1 Corinthians",16,13],["2 Timothy",1,7],
    ["2 Timothy",3,16],["Hebrews",12,1],["Hebrews",13,20],["1 Peter",1,3],["2 Peter",1,10],["Revelation",21,4],["Revelation",22,20]
  ]}
];

export const DEEP_STUDY_365 = MONTHLY_PILLARS.flatMap(month =>
  month.list.map(([book, chap, anchorVerse]) => ({
    pillar: month.title,
    book,
    chap,
    anchorVerse,
  })),
);

export const OT_CHAPS = [];
export const NT_CHAPS = [];
for (const [id, name, chapterCount] of BOOKS) {
  for (let chapter = 1; chapter <= chapterCount; chapter += 1) {
    const entry = { id, name, c: chapter, tag: id <= 39 ? "OT" : "NT" };
    (id <= 39 ? OT_CHAPS : NT_CHAPS).push(entry);
  }
}

/** Return the established four/five-chapter daily reading assignment (1-based day). */
export function getDailyReading(day) {
  if (!Number.isInteger(day) || day < 1 || day > 365) {
    throw new RangeError("Programme day must be an integer from 1 to 365.");
  }
  const otStart = Math.floor(((day - 1) * OT_CHAPS.length) / 365);
  const otEnd = Math.floor((day * OT_CHAPS.length) / 365);
  return [
    ...OT_CHAPS.slice(otStart, Math.max(otStart + 1, otEnd)),
    NT_CHAPS[((day - 1) * 2) % NT_CHAPS.length],
    NT_CHAPS[((day - 1) * 2 + 1) % NT_CHAPS.length],
  ];
}

/** Sunday is programme day 1; each subsequent week advances by seven days. */
export function getWeeklyMemoryTarget(weekNumber) {
  if (!Number.isInteger(weekNumber) || weekNumber < 1 || weekNumber > 53) {
    throw new RangeError("Memory verse week must be an integer from 1 to 53.");
  }
  const sundayDay = Math.min(365, (weekNumber - 1) * 7 + 1);
  const entry = DEEP_STUDY_365[sundayDay - 1];
  return {
    book: entry.book,
    chap: entry.chap,
    verse: entry.anchorVerse,
    sundayDay,
    pillar: entry.pillar,
  };
}

/** Validate programme length, references, and the daily reading-plan contract. */
export function validateProgramme() {
  const errors = [];
  if (MONTHLY_PILLARS.length !== 12) errors.push(`Expected 12 monthly themes; found ${MONTHLY_PILLARS.length}.`);
  if (DEEP_STUDY_365.length !== 365) errors.push(`Expected 365 Deep Study entries; found ${DEEP_STUDY_365.length}.`);
  const bookMap = new Map(BOOKS.map(([id, name, chapters]) => [name, { id, chapters }]));
  for (const [index, entry] of DEEP_STUDY_365.entries()) {
    const book = bookMap.get(entry.book);
    if (!book) errors.push(`Day ${index + 1}: unknown book ${entry.book}.`);
    else if (!Number.isInteger(entry.chap) || entry.chap < 1 || entry.chap > book.chapters) errors.push(`Day ${index + 1}: invalid chapter ${entry.book} ${entry.chap}.`);
    if (!Number.isInteger(entry.anchorVerse) || entry.anchorVerse < 1) errors.push(`Day ${index + 1}: invalid anchor verse.`);
    if (!entry.pillar) errors.push(`Day ${index + 1}: missing monthly theme.`);
  }
  for (let day = 1; day <= 365; day += 1) {
    const readings = getDailyReading(day);
    const ot = readings.filter(item => item.tag === "OT").length;
    const nt = readings.filter(item => item.tag === "NT").length;
    if (![4, 5].includes(readings.length) || ![2, 3].includes(ot) || nt !== 2) {
      errors.push(`Day ${day}: invalid reading distribution (OT ${ot}, NT ${nt}).`);
    }
  }
  for (let week = 1; week <= 53; week += 1) {
    const target = getWeeklyMemoryTarget(week);
    if (!target.book || !target.chap || !target.verse || !target.sundayDay) errors.push(`Week ${week}: incomplete memory target.`);
  }
  return { valid: errors.length === 0, errors };
}
