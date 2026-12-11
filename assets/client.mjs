import {rewrite, compare, stats, reading} from "./core.mjs";
(function browserApp(){
  const $=id=>document.getElementById(id),tool=document.body.dataset.tool,form=$("tool"),draft=$("draft"),status=$("status"),result=$("result"),actions=$("result-actions");
  let exportText="",busy=false,revision=0;
  const el=(tag,content,cls)=>{const e=document.createElement(tag);if(content!==undefined)e.textContent=content;if(cls)e.className=cls;return e;};
  const message=s=>{status.textContent=s;};
  function reset(){result.replaceChildren();result.hidden=true;actions.hidden=true;exportText="";}
  function reveal(text){exportText=text;result.hidden=false;actions.hidden=false;}
  function block(s){result.append(el("div",s,"result-text"));}
  function metrics(items){const grid=el("div",undefined,"metrics");for(const [label,value] of items){const m=el("div",undefined,"metric");m.append(el("span",label),el("strong",String(value)));grid.append(m);}result.append(grid);}
  function list(items){const u=el("ul",undefined,"edit-list");for(const x of items)u.append(el("li",x));result.append(u);}
  function textValue(node,required=true){const s=node.value;if(s.length>100000)throw Error("Use no more than 100,000 characters per field.");if(required&&!s.trim())throw Error("Enter some text first.");return s;}
  function showStats(s){metrics([["Words",s.words],["Characters",s.characters],["Without spaces",s.charactersWithoutWhitespace],["Approx. sentences",s.sentences],["Paragraphs",s.paragraphs],["Reading time",s.readingSeconds+" s"],["Speaking time",s.speakingSeconds+" s"]]);}
  function run(){
    if(busy)return;
    reset();
    try{
      const input=textValue(draft,tool!=="words");
      if(tool==="rewrite"){
        const r=rewrite(input,$("style").value);
        block(r.text);
        result.append(el("h3","Changes made: "+r.edits.length));
        if(r.edits.length)list(r.edits.map(x=>x.before+" → "+x.after));
        else result.append(el("p","No matching phrases needed editing. The local editor leaves other wording unchanged.","small"));
        reveal(r.text);message("Local phrase editor complete. Review your edits.");
      }else if(tool==="compare"){
        const sources=[1,2,3].map(i=>({name:"Source "+i,text:textValue($("source"+i),i===1)})).filter(s=>s.text.trim());
        const r=compare(input,sources,Number($("width").value));
        metrics([["Phrase overlap",r.coverage+"%"],["Matched draft words",r.matchedWords+" / "+r.draftWords]]);
        result.append(el("p","Measured exact phrase overlap with supplied sources only. This is not a plagiarism verdict.","small"));
        const highlight=el("div",undefined,"result-text");let pos=0;
        for(const span of r.spans){highlight.append(document.createTextNode(input.slice(pos,span.start)),el("mark",input.slice(span.start,span.end)));pos=span.end;}
        highlight.append(document.createTextNode(input.slice(pos)));result.append(el("h3","Highlighted draft"),highlight);
        for(const s of r.sources){result.append(el("h3",s.name+" — "+s.coverage+"% overlap"));if(s.examples.length)list(s.examples);else result.append(el("p","No matching phrases.","small"));}
        reveal("Draft phrase overlap: "+r.coverage+"% ("+r.matchedWords+"/"+r.draftWords+" words)\nMinimum phrase length: "+r.width+"\nSupplied sources only; not a plagiarism verdict.\n\n"+r.sources.map(s=>s.name+": "+s.coverage+"%\n"+s.examples.join("\n")).join("\n\n"));message("Comparison complete.");
      }else if(tool==="words"){const s=stats(input);showStats(s);reveal(JSON.stringify(s,null,2));message("Word and character counts.");}
      else if(tool==="reading"){const s=reading(input);metrics([["Reading ease",s.score],["Estimated grade",s.grade],["Reading level",s.band],["Words / sentence",s.averageSentenceWords]]);result.append(el("p","Approximate English-language estimates, not a quality score.","small"));showStats(s);reveal(JSON.stringify(s,null,2));message("Readability estimate complete.");}
    }catch(e){message(e.message||"Unable to process your text.");}
  }
  form.addEventListener("submit",e=>{e.preventDefault();run();});
  form.addEventListener("input",()=>{revision++;if(busy)return;if(tool==="words")run();else{reset();message("Input changed. Run the tool again to update results.");}});
  for(const field of form.querySelectorAll("[data-text-target]"))field.addEventListener("change",async()=>{
    const file=field.files[0];if(!file)return;
    const start=++revision;
    try{
      if(!/\.(txt|md)$/i.test(file.name)||file.size>400000)throw Error("Choose a .txt or .md file under 400 KB.");
      const content=await file.text();
      if(content.includes("\u0000")||content.length>100000)throw Error("The file must contain plain text and no more than 100,000 characters.");
      if(start!==revision)return;
      const target=$(field.dataset.textTarget);target.value=content;target.dispatchEvent(new Event("input",{bubbles:true}));if(!busy)message("Text file loaded locally.");
    }catch(e){message(e.message||"Unable to read text file.");}
    finally{field.value="";}
  });
  if($("search-phrase"))$("search-phrase").addEventListener("click",()=>{
    const phrase=draft.value.slice(draft.selectionStart,draft.selectionEnd).trim();
    if(phrase.length>160||phrase.split(/\s+/).filter(Boolean).length<5){message("Select a distinctive phrase of at least five words and at most 160 characters.");return;}
    const url="https://www.google.com/search?q="+encodeURIComponent('"'+phrase+'"');
    window.open(url,"_blank","noopener,noreferrer");
    message("Selected phrase sent to Google. Review sources in the new tab; this is not an automatic plagiarism scan.");
  });
  $("sample").addEventListener("click",()=>{if(busy)return;draft.value=tool==="rewrite"?"In order to utilize our resources, we commenced the project prior to the deadline. The team has the ability to provide assistance.":tool==="compare"?"The river flows through a wide valley before reaching the ocean. Our observations continued throughout the summer.":"Clear writing helps readers follow an idea. Short sentences and familiar words make explanations easier to understand.";if(tool==="compare"){$("source2").value="";$("source3").value="";$("source1").value="The river flows through a wide valley before reaching the ocean. The report describes the surrounding landscape.";}revision++;run();});
  $("clear").addEventListener("click",()=>{if(busy)return;revision++;form.reset();reset();message("Your results will appear here.");draft.focus();});
  $("copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(exportText);message("Copied result.");}catch{message("Clipboard unavailable. Download the result instead.");}});
  $("save").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([exportText],{type:"text/plain;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download="cleardraft-result.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  if($("ai"))$("ai").addEventListener("click",async()=>{
    if(busy)return;
    let session;const buttons=[...form.querySelectorAll("button")];
    try{
      const input=textValue(draft),started=revision;if(input.length>12000)throw Error("For on-device AI, edit one section of up to 12,000 characters at a time.");
      if(!globalThis.Rewriter)throw Error("On-device AI is not available in this browser. The free phrase editor still works.");
      busy=true;buttons.forEach(b=>b.disabled=true);reset();
      const options={tone:$("style").value==="concise"?"as-is":"more-casual",format:"plain-text",length:$("style").value==="concise"?"shorter":"as-is",sharedContext:"Improve clarity of the user's writing. Preserve factual meaning, names, numbers, citations and direct quotations. Do not invent sources or facts.",expectedInputLanguages:["en"],expectedContextLanguages:["en"],outputLanguage:"en"};
      const availability=await Rewriter.availability(options);
      if(!["available","downloadable","downloading"].includes(availability))throw Error("This device cannot use the on-device model. Try Improve wording instead.");
      message("Starting browser-managed AI. The model may need a download.");
      session=await Rewriter.create({...options,monitor(m){m.addEventListener("downloadprogress",e=>{message("Model download: "+Math.round(e.loaded*100)+"%");});}});
      const output=await session.rewrite(input);if(started!==revision){reset();message("Input changed during rewriting. Run the tool again.");return;}
      if(!output.trim())throw Error("The model returned no text.");
      block(output);reveal(output);message("AI rewrite complete. Verify meaning, facts and citations before using it.");
    }catch(e){message(e.message||"On-device AI failed. Use Improve wording instead.");}
    finally{try{session?.destroy();}catch{}busy=false;buttons.forEach(b=>b.disabled=false);}
  });
})();
