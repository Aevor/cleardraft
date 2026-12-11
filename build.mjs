import fs from "node:fs";
import path from "node:path";
import {renderSite} from "./site.mjs";
const base=(process.env.SITE_URL||process.env.RENDER_EXTERNAL_URL||"").trim().replace(/\/$/,"");
if(base&&!/^https:\/\/[a-z0-9.-]+(?::\d+)?$/i.test(base))throw Error("SITE_URL must be an HTTPS origin");
const adsense=process.env.ADSENSE_PUBLISHER_ID||"";
if(adsense&&!/^ca-pub-\d{16}$/.test(adsense))throw Error("Invalid AdSense publisher ID");
const files=renderSite(base,{google:process.env.GOOGLE_SITE_VERIFICATION,bing:process.env.BING_SITE_VERIFICATION,adsense,adsCode:process.env.ADSENSE_CODE_ENABLED==="true"});
fs.rmSync("dist",{recursive:true,force:true});
for(const [name,content] of Object.entries(files)){const target=path.join("dist",name);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content);}
fs.cpSync("assets","dist/assets",{recursive:true});
console.log("Built ClearDraft "+(base?"for "+base:"as a noindex preview"));
