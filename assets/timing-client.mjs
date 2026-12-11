import {wordTime} from "./timing.mjs";
const form=document.getElementById("time-form"),wordCount=document.getElementById("word-count"),rate=document.getElementById("speed"),minutes=document.getElementById("time-result"),note=document.getElementById("time-note");
function update(){
  try{
    if(wordCount.value.trim()===""||rate.value.trim()==="")throw Error("Enter a word count and reading or speaking speed.");
    const words=Number(wordCount.value),wpm=Number(rate.value),r=wordTime(words,wpm);
    const h=Math.floor(r.seconds/3600),m=Math.floor(r.seconds%3600/60),s=r.seconds%60;
    minutes.textContent=(h?h+" h ":"")+m+" min "+s+" sec";
    note.textContent=words.toLocaleString("en-US")+" words at "+wpm.toLocaleString("en-US")+" words per minute. This is an estimate; pauses are not included.";
  }catch(error){minutes.textContent="—";note.textContent=error.message;}
}
form.addEventListener("submit",e=>{e.preventDefault();update();});
form.addEventListener("input",update);
form.querySelectorAll("[data-speed]").forEach(button=>button.addEventListener("click",()=>{rate.value=button.dataset.speed;update();}));
update();
