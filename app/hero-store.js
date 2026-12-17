import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import path from "node:path";
import defaults from "./defaults.json";

const dir = path.join(process.cwd(), ".hero-data");
const file = path.join(dir, "hero.json");

export async function readHero() {
  try {
    const data = JSON.parse(await readFile(file, "utf8"));
    if (data.portrait === "/shekhar-anime.png") data.portrait = defaults.portrait;
    return data;
  }
  catch (e) { if (e.code === "ENOENT") return defaults; throw e; }
}

export async function saveHero(data, image) {
  await mkdir(dir, {recursive:true});
  const id = randomUUID();
  if (image) {
    await writeFile(path.join(dir,id+".webp"),image);
    data.portrait = "/api/hero/photo?id="+id;
  }
  const tmp = path.join(dir,id+".tmp");
  await writeFile(tmp, JSON.stringify(data,null,2));
  await rename(tmp,file);
  return data;
}

export async function photo(id) {
  if (!/^[a-f0-9-]{36}$/.test(id)) return null;
  return readFile(path.join(dir,id+".webp")).catch(()=>null);
}
