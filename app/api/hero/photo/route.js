import { photo } from "../../../hero-store";

export async function GET(request) {
  const image = await photo(new URL(request.url).searchParams.get("id"));
  if (!image) return new Response(null,{status:404});
  return new Response(image,{headers:{"Content-Type":"image/webp","Cache-Control":"public, max-age=31536000, immutable"}});
}
