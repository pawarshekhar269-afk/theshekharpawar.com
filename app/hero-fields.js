export const limits = {heading:36,intro:70,description:320,button:24,alt:90};
export const links = ["url","linkedin"];
function validLink(value) {
  return typeof value === "string" && value.length <= 500 &&
    (value === "#home" ||
    (/^https?:\/\//i.test(value) && URL.canParse(value)) ||
    /^(mailto|tel):[^\s]+$/i.test(value));
}
export function validate(data) {
  const text = (v,n) => typeof v === "string" && v.trim() && v.length <= n;
  for (const [key,n] of Object.entries(limits))
    if (!text(data[key],n)) return "Check "+key+" (1–"+n+" characters).";
  for (const key of links)
    if (!(key === "url" && data[key] === "") && !validLink(data[key])) return "Check "+key+". Use https://, mailto:, or tel:.";
  if (typeof data.avatar !== "boolean") return "Choose a portrait.";
  if (!Array.isArray(data.roles) || !data.roles.length || data.roles.length>12 ||
    !data.roles.every(v=>text(v,32))) return "Add 1–12 roles, up to 32 characters each.";
  if (!Array.isArray(data.stats) || data.stats.length!==4 ||
    !data.stats.every(row=>Array.isArray(row) && row.length===3 && Number.isInteger(row[0]) &&
      row[0]>=0 && row[0]<=9999999 && text(row[1],60) && ["+","cr","k+","#",""].includes(row[2])))
    return "Check the four counters and labels. Values must be whole numbers from 0 to 9,999,999.";
}
