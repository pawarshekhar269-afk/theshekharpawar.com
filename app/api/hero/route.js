import { timingSafeEqual } from "node:crypto";
import sharp from "sharp";
import { readHero, saveHero } from "../../hero-store";
import { validate, links, limits } from "../../hero-fields";
import defaults from "../../defaults.json";

export async function PUT(request) {
  const fail = (error,status=400)=>Response.json({error},{status});
  const secret = Buffer.from(process.env.HERO_ADMIN_KEY || "");
  const key = Buffer.from(request.headers.get("x-hero-key") || "");
  if (!secret.length || secret.length !== key.length || !timingSafeEqual(secret,key))
    return fail("Check the admin key in .env.local.",403);
  if (Number(request.headers.get("content-length")) > 9*1024*1024) return fail("Upload a smaller image.",413);
  let data, image;
  try {
    const form = await request.formData();
    const raw = JSON.parse(form.get("content"));
    data = Object.fromEntries([...Object.keys(limits),...links,"roles","stats","avatar"].map(k=>[k,raw[k]]));
    const error = validate(data);
    if (error) return fail(error);
    const upload = form.get("image");
    if (upload) {
      if (upload.size > 8*1024*1024) return fail("Maximum upload is 8 MB.");
      const source = sharp(Buffer.from(await upload.arrayBuffer()),{limitInputPixels:32000000});
      if (!["png","jpeg","webp"].includes((await source.metadata()).format)) return fail("Use PNG, JPEG or WebP.");
      image = await source.rotate().resize({width:2048,height:3072,fit:"inside",withoutEnlargement:true}).webp({quality:94}).toBuffer();
    }
    data.portrait = form.get("resetPhoto") === "yes" ? defaults.portrait : (await readHero()).portrait;
  } catch { return fail("Invalid content or image."); }
  return Response.json(await saveHero(data,image));
}
