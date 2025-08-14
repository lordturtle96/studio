/**
 * Use Firebase Storage if you prefer Firebase tooling/permissions.
 */
import admin from "firebase-admin"; import path from "node:path"; import fs from "node:fs"; import crypto from "node:crypto";
type Persona="hypatia"|"hectae"|"hella";
const keyB64=process.env.FIREBASE_SERVICE_ACCOUNT_BASE64||""; if(!keyB64) throw new Error("FIREBASE_SERVICE_ACCOUNT_BASE64 required");
const creds=JSON.parse(Buffer.from(keyB64,"base64").toString("utf8"));
admin.initializeApp({ credential: admin.credential.cert(creds), storageBucket: `${process.env.FIREBASE_PROJECT_ID}.appspot.com` });
const bucket=admin.storage().bucket();
const alt:Record<Persona,string>={ hypatia:"Hypatia — warm, realistic portrait...", hectae:"Hectae — welcoming craftsperson...", hella:"Hella — approachable strategist..."};
function hashFile(fp:string){return crypto.createHash("sha256").update(fs.readFileSync(fp)).digest("hex").slice(0,10);}
(async()=>{
  const base=path.resolve("assets","avatars"); const personas:Persona[]=["hypatia","hectae","hella"]; const manifest:any[]=[];
  for(const p of personas){const dir=path.join(base,p); if(!fs.existsSync(dir)) continue;
    for(const f of fs.readdirSync(dir)){ if(!/\.(png|jpe?g|webp|avif)$/i.test(f)) continue;
      const fp=path.join(dir,f); const h=hashFile(fp); const ext=path.extname(f); const name=path.basename(f,ext);
      const dest=`avatars/${p}/${name}.${h}${ext}`;
      await bucket.upload(fp,{destination:dest, gzip:true, metadata:{ cacheControl:"public, max-age=31536000, immutable" }});
      // Firebase public URL pattern with token-less access requires public rules; otherwise sign URLs server-side.
      const url=`https://storage.googleapis.com/${bucket.name}/${dest}`;
      const m=/_(\d+)x(\d+)/.exec(name); const width=m?+m[1]:512, height=m?+m[2]:512;
      manifest.push({persona:p,style:"welcoming-realistic",file:dest,url,width,height,alt:alt[p],license:"Royalty-Free",version:h});
    }
  }
  const tmp=".tmp.manifest.json"; fs.writeFileSync(tmp,JSON.stringify(manifest,null,2));
  await bucket.upload(tmp,{destination:"avatars/manifest.v1.json",gzip:true,metadata:{cacheControl:"public, max-age=300"}});
  console.log(`Uploaded ${manifest.length} assets to gs://${bucket.name}/avatars`);
})().catch(e=>{console.error(e);process.exit(1);});
