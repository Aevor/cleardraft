export function tokens(text) {
  return Array.from(text.matchAll(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*(?:['’][\p{L}\p{N}\p{M}]+)*/gu), m=>({key:m[0].normalize("NFKC").toLowerCase().replace(/’/g,"'"),start:m.index,end:m.index+m[0].length}));
}

export function rewrite(text,mode="plain") {
  const basic=[["in order to","to"],["due to the fact that","because"],["at this point in time","now"],["in the event that","if"],["with regard to","about"],["a large number of","many"],["a sufficient number of","enough"],["for the purpose of","to"],["prior to","before"],["subsequent to","after"],["utilize","use"],["utilizes","uses"],["utilized","used"],["utilizing","using"],["commence","start"],["commences","starts"],["commenced","started"],["commencing","starting"],["approximately","about"],["on a regular basis","regularly"],["in close proximity to","near"],["has the ability to","can"],["is able to","can"],["make a decision","decide"],["take into consideration","consider"],["provide assistance","help"],["provides assistance","helps"],["provided assistance","helped"],["providing assistance","helping"],["a variety of","several"],["in spite of the fact that","although"],["despite the fact that","although"]];
  const concise=[["it is important to note that","note that"],["it should be noted that","note that"],["at the present time","now"],["in the near future","soon"],["in most cases","usually"],["with the exception of","except for"],["on the grounds that","because"],["in the absence of","without"]];
  const edits=[];
  // Preserve quoted passages, links, inline code, and common citation forms.
  const protect=/(https?:\/\/[^\s<>"“”]+|www\.[^\s<>"“”]+|`[^`\n]*`|“[^”]*”|"[^"\n]*"|\[[^\]\n]*\]|\([^)\n]*\b(?:19|20)\d{2}[a-z]?\b[^)\n]*\))/giu;
  const segments=text.split(protect);
  const rules=mode==="concise"?[...basic,...concise]:basic;
  const pairs=new Map(rules);
  const pattern=new RegExp("(?<![\\p{L}\\p{N}\\p{M}_])(?:"+[...pairs.keys()].sort((a,b)=>b.length-a.length).join("|")+")(?![\\p{L}\\p{N}\\p{M}_])","giu");
  const result=segments.map((part,i)=>i%2?part:part.replace(pattern,m=>{
    let replacement=pairs.get(m.toLowerCase());
    if(m===m.toUpperCase())replacement=replacement.toUpperCase();
    else if(m[0]===m[0].toUpperCase())replacement=replacement[0].toUpperCase()+replacement.slice(1);
    edits.push({before:m,after:replacement});return replacement;
  })).join("");
  return {text:result,edits};
}

export function compare(draft,sources,width=5) {
  if(![4,5,8].includes(width))throw Error("Choose a supported phrase length.");
  const d=tokens(draft);
  if(d.length<width)throw Error("Your draft needs at least "+width+" words.");
  if(!sources.length||sources.length>3)throw Error("Provide one to three sources.");
  const union=new Uint8Array(d.length),rows=[];
  for(const source of sources) {
    const ref=tokens(source.text);
    if(ref.length<width)throw Error(source.name+" needs at least "+width+" words.");
    const dict=new Set(),matched=new Uint8Array(d.length),examples=new Set();
    for(let i=0;i<=ref.length-width;i++)dict.add(ref.slice(i,i+width).map(w=>w.key).join(" "));
    for(let i=0;i<=d.length-width;i++){
      const phrase=d.slice(i,i+width).map(w=>w.key).join(" ");
      if(!dict.has(phrase))continue;
      for(let j=i;j<i+width;j++){matched[j]=1;union[j]=1;}
      if(examples.size<8)examples.add(draft.slice(d[i].start,d[i+width-1].end));
    }
    const count=matched.reduce((a,b)=>a+b,0);
    rows.push({name:source.name,words:ref.length,matchedWords:count,coverage:Math.round(1000*count/d.length)/10,examples:[...examples]});
  }
  const spans=[];
  for(let i=0;i<d.length;i++)if(union[i]){const start=d[i].start;while(i+1<d.length&&union[i+1])i++;spans.push({start,end:d[i].end});}
  const count=union.reduce((a,b)=>a+b,0);
  return {draftWords:d.length,matchedWords:count,coverage:Math.round(1000*count/d.length)/10,sources:rows,spans,width};
}

export function stats(text){
  const words=tokens(text), sentences=text.split(/[.!?]+(?:\s+|$)/u).filter(s=>tokens(s).length).length;
  const paragraphs=text.trim()?text.trim().split(/\n\s*\n/u).filter(s=>s.trim()).length:0;
  return {words:words.length,characters:[...text].length,charactersWithoutWhitespace:[...text.replace(/\s/gu,"")].length,sentences,paragraphs,readingSeconds:Math.ceil(words.length/200*60),speakingSeconds:Math.ceil(words.length/130*60)};
}

export function reading(text){
  const st=stats(text);
  if(st.words<10)throw Error("Enter at least 10 words for an approximate readability estimate.");
  let syllables=0, english=0;
  for(const t of tokens(text)){
    let w=t.key.replace(/[^a-z]/g,"");
    if(!w)continue;
    english++;
    if(w.length<=3){syllables++;continue;}
    if(w.endsWith("e")&&!w.endsWith("le"))w=w.slice(0,-1);
    syllables+=Math.max(1,(w.match(/[aeiouy]+/g)||[]).length);
  }
  if(english<st.words*.9)throw Error("Readability estimates are designed for English prose.");
  const asl=st.words/Math.max(1,st.sentences),asw=syllables/english;
  const score=Math.round((206.835-1.015*asl-84.6*asw)*10)/10;
  const grade=Math.max(0,Math.round((.39*asl+11.8*asw-15.59)*10)/10);
  const band=score>=80?"Easy":score>=60?"Plain English":score>=40?"Moderately difficult":"Difficult";
  return {...st,syllables,averageSentenceWords:Math.round(asl*10)/10,score,grade,band};
}
