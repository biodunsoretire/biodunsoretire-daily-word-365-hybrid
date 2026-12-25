import { getYorSourceEvidence } from "./translation-service.mjs";

(() => {
  "use strict";
  const list=document.getElementById("resource-licence-list");
  const status=document.getElementById("resource-licence-status");
  if(!list||!status)return;
  const text=(tag,value)=>{const node=document.createElement(tag);node.textContent=value||"";return node;};
  function link(label,url){
    const node=document.createElement("a");node.textContent=label;node.href=url;
    node.target="_blank";node.rel="noopener noreferrer";return node;
  }
  function attachYorEvidence(body){
    const panel=document.createElement("details");
    panel.className="resource-licence-evidence";
    panel.append(text("summary","Live HelloAO source-edition evidence"));
    const content=document.createElement("div");
    content.append(text("p","Loading the exact Bíbélì Mímọ́ edition and licence metadata…"));
    panel.append(content);body.append(panel);
    getYorSourceEvidence().then(evidence=>{
      content.replaceChildren();
      content.append(text("p","Selected source edition ID: "+evidence.editionId));
      content.append(text("p","Metadata retrieved: "+evidence.retrievedAt));
      content.append(text("p","Source endpoint: "+evidence.metadataEndpoint));
      content.append(text("p","Edition-specific licence metadata: "+JSON.stringify(evidence.licence)));
      if(evidence.licenceUrl)content.append(text("p","Edition licence URL: "+evidence.licenceUrl));
      content.append(text("p","HelloAO catalogue-wide rights metadata: "+JSON.stringify(evidence.catalogueRights)));
      content.append(text("p",evidence.catalogueRightsScope));
      const raw=text("pre",JSON.stringify(evidence.raw,null,2));
      raw.style.whiteSpace="pre-wrap";
      raw.style.overflowWrap="anywhere";
      raw.style.maxHeight="18rem";
      raw.style.overflow="auto";
      content.append(text("p","Retained raw source record:"));
      content.append(raw);
    }).catch(error=>{
      content.replaceChildren(text("p","Live source evidence is not available: "+(error.message||"unknown error")+". Connect to the internet and reopen this section."));
    });
  }
  function renderEdition(item){
    const details=document.createElement("details");
    details.className="resource-licence-item";
    const summary=text("summary",item.id+" — "+item.name);
    details.append(summary);
    const body=document.createElement("div");body.className="resource-licence-details";
    body.append(text("p","Language: "+item.language));
    body.append(text("p","Coverage: "+item.coverage));
    body.append(text("p","Licence: "+item.licence));
    body.append(text("p","Status: "+item.rightsStatus+" · Delivery: "+item.delivery));
    const source=document.createElement("p");source.append("Source: ",link(item.source,item.sourceUrl));body.append(source);
    const licence=document.createElement("p");licence.append("Licence details: ",link("Open source/licence notice",item.licenceUrl));body.append(licence);
    body.append(text("p","Required attribution: "+item.attribution));
    body.append(text("p","Changes and restrictions: "+item.changes));
    if(item.id==="YOR")attachYorEvidence(body);
    details.append(body);return details;
  }
  fetch("./data/translation-provenance.json",{cache:"no-cache"})
    .then(response=>{if(!response.ok)throw new Error("HTTP "+response.status);return response.json();})
    .then(data=>{
      if(!Array.isArray(data.editions)||!data.editions.length)throw new Error("The edition register is empty.");
      const fragment=document.createDocumentFragment();
      data.editions.forEach(item=>fragment.append(renderEdition(item)));
      list.replaceChildren(fragment);
      status.textContent=data.editions.length+" translation editions listed. Rights status is edition-specific; conditional and restricted entries are not redistribution permission.";
    })
    .catch(error=>{status.textContent="The copyright and licence register could not be loaded: "+error.message+". Connect to the internet and reopen this section.";});
})();
