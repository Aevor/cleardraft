import {tokens,rewrite,compare,stats,reading} from "./assets/core.mjs";
import {renderSite} from "./site.mjs";
function runChecks(render) {
  let n=0;
  const eq=(actual,expected,label)=>{if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error(label+": "+JSON.stringify(actual));n++;};
  const fails=(fn,label)=>{let caught=false;try{fn()}catch{caught=true}eq(caught,true,label)};
  eq(rewrite("In order to utilize this.").text,"To use this.","plain rewrite");
  eq(rewrite('He said "in order to utilize this" in order to help.').text,'He said "in order to utilize this" to help.',"quote protection");
  eq(rewrite("Read https://example.test/utilize [utilize] prior to class.").text,"Read https://example.test/utilize [utilize] before class.","links and citations");
  eq(rewrite("IN ORDER TO COMMENCE").text,"TO START","upper case");
  eq(rewrite("A plain sentence.").edits.length,0,"no fabricated changes");
  eq(rewrite("It is important to note that this works.","concise").text,"Note that this works.","concise");
  eq(rewrite("The trial involved 25 people (Smith, 2020).").text,"The trial involved 25 people (Smith, 2020).","facts unchanged");
  eq(compare("One two three four five six",[{name:"A",text:"one two three four five six"}]).coverage,100,"exact overlap");
  eq(compare("one two three four five six",[{name:"A",text:"red blue green orange purple pink"}]).coverage,0,"unrelated");
  eq(compare("one two three four five six seven eight nine ten",[{name:"A",text:"one two three four five"},{name:"B",text:"six seven eight nine ten"}]).coverage,100,"union");
  eq(compare("one two three four five six",[{name:"A",text:"one two three four five"},{name:"B",text:"one two three four five"}]).matchedWords,5,"no double-counting");
  const punct="One, two three four five! Extra.";
  const match=compare(punct,[{name:"A",text:"one two three four five"}]);
  eq(punct.slice(match.spans[0].start,match.spans[0].end),"One, two three four five","original offsets");
  eq(compare("café one two three four",[{name:"A",text:"cafe\u0301 one two three four"}]).coverage,100,"Unicode equivalence");
  fails(()=>compare("one two",[{name:"A",text:"one two three four five"}]),"short draft");
  fails(()=>compare("one two three four five",[{name:"A",text:"tiny"}]),"short source");
  fails(()=>compare("one two three four five",[],5),"empty sources");
  eq(stats("Hello world.\n\nAnother sentence!").words,4,"word count");
  eq(stats("Hello world.\n\nAnother sentence!").paragraphs,2,"paragraph count");
  eq(stats("").words,0,"empty stats");
  eq(stats("I don’t know.").words,3,"apostrophe");
  fails(()=>reading("short"),"short readability");
  eq(Number.isFinite(reading("This is a clear sentence. It uses familiar words and is easy to read.").score),true,"readability");
  const site=render("https://example.test");
  eq(Object.keys(site).filter(p=>p.endsWith("index.html")).length,7,"seven HTML pages");
  for(const p of ["","humanize-text/","plagiarism-checker/","word-counter/","readability-checker/","privacy/","about/"]){
    eq(site[p+"index.html"].includes('href="https://example.test/'+p+'"'),true,"canonical "+p);
    eq(site[p+"index.html"].includes("<h1>"),true,"heading "+p);
  }
  eq(site["sitemap.xml"].includes("https://example.test/plagiarism-checker/"),true,"sitemap");
  eq(render("")["index.html"].includes('content="noindex"'),true,"preview indexing protection");
  eq(render("")["robots.txt"].includes("Disallow: /"),true,"preview robots");
  eq(render("https://example.test")["robots.txt"].includes("Allow: /"),true,"live robots");
  eq(new Set(Object.keys(site).filter(x=>x.endsWith("index.html")).map(x=>site[x].match(/<title>(.*?)<\/title>/)[1])).size,7,"unique page titles");
  return n;
}
console.log(runChecks(renderSite)+" checks passed");
