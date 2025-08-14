import { Storage } from "@google-cloud/storage";
import path from "node:path"; import fs from "node:fs"; import crypto from "node:crypto";

type Persona = "hypatia"|"hectae"|"hella";
const projectId = process.env.GCP_PROJECT_ID!;
const bucketName = process.env.AVATAR_BUCKET!;
const keyBase64 = process.env.GCP_SERVICE_ACCOUNT_KEY_BASE64 || "";

const storage = new Storage({
  projectId,
  credentials: keyBase64 ? JSON.parse(Buffer.from(keyBase64, "base64").toString("utf8")) : undefined,
});
const BUCKET = storage.bucket(bucketName);

const alt: Record<Persona,string> = {
  hypatia:"Hypatia — warm, realistic portrait inspired by an ancient mathematician; neutral background.",
  hectae:"Hectae — welcoming craftsperson/engineer portrait; soft studio light.",
  hella:"Hella — approachable business strategist portrait; friendly expression."
};

function hashFile(fp:string){return crypto.createHash("sha256").update(fs.readFileSync(fp)).digest("hex").slice(0,10);}
async function upload(local:string,dest:string){await BUCKET.upload(local,{destination:dest,gzip:true,metadata:{cacheControl:"public, max-age=31536000, immutable"}});return process.env.AVATAR_CDN_HOST?`https://${process.env.AVATAR_CDN_HOST}/${dest}`:`https://storage.googleapis.com/${bucketName}/${dest}`;}

(async()=>{
  const base = path.resolve("assets","avatars"); const personas:Persona[]=["hypatia","hectae","hella"]; const manifest:any[]=[];
  for(const p of personas){
    const dir=path.join(base,p); if(!fs.existsSync(dir)) continue;
    for(const f of fs.readdirSync(dir)){ if(!/\.(png|jpe?g|webp|avif)$/i.test(f)) continue;
      const fp=path.join(dir,f); const h=hashFile(fp); const ext=path.extname(f); const name=path.basename(f,ext);
      const dest=`avatars/${p}/${name}.${h}${ext}`; const url=await upload(fp,dest);
      const m=/_(\d+)x(\d+)/.exec(name); const width=m?+m[1]:512, height=m?+m[2]:512;
      manifest.push({persona:p,style:"welcoming-realistic",file:dest,url,width,height,alt:alt[p],license:"Royalty-Free",version:h});
    }
  }
  const tmp=".tmp.manifest.json"; fs.writeFileSync(tmp,JSON.stringify(manifest,null,2));
  await BUCKET.upload(tmp,{destination:"avatars/manifest.v1.json",gzip:true,metadata:{cacheControl:"public, max-age=300"}});
  console.log(`Uploaded ${manifest.length} assets to gs://${bucketName}/avatars`); 
})().catch(e=>{console.error(e);process.exit(1);});
