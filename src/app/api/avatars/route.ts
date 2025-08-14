import { NextRequest, NextResponse } from "next/server";
import { fetchManifest, selectAvatar, Persona } from "@/lib/avatars-source";
const personas = new Set(["hypatia","hectae","hella"]);

export async function GET(req: NextRequest) {
  const persona = req.nextUrl.searchParams.get("persona") as string || "";
  if (!personas.has(persona)) {
    return NextResponse.json({error:"invalid persona"}, { status: 400 });
  }
  try {
    const m = await fetchManifest();
    const a = selectAvatar(m, persona as Persona);
    if (!a) {
        return NextResponse.json({error:"no avatar found"}, { status: 404 });
    }
    const response = NextResponse.json({ persona:a.persona, url:a.url, width:a.width, height:a.height, alt:a.alt, version:a.version });
    response.headers.set("Cache-Control", "public, max-age=60");
    return response;
  } catch(e) {
    return NextResponse.json({error:"manifest fetch failed"}, { status: 500 });
  }
}
