import { useEffect, useRef, useState } from "react";
import { limits, validate } from "./hero-fields";
import defaults from "./defaults.json";

export function Inline({name,editor}) {
  const value=editor.content[name];
  if(!editor.editing) return value;
  return <span role="textbox" aria-label={name} contentEditable="plaintext-only"
    className="inline-edit" suppressContentEditableWarning
    onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();e.currentTarget.blur();}}}
    onInput={e=>editor.change(name,e.currentTarget.textContent)}>
    {editor.saved[name]}
  </span>;
}

export function useEditor(initial,enabled,offline) {
  const [saved,setSaved]=useState(initial);
  const [draft,setDraft]=useState(null);
  const [field,select]=useState("");
  const [upload,setUpload]=useState(null);
  const [message,notify]=useState("");
  const [busy,setBusy]=useState(false);
  const password=useRef(null);
  const content=draft || saved;
  const change=(k,v)=>{setDraft(old=>({...old,[k]:v}));notify("");};
  useEffect(()=>{
    if(!upload) return;
    const url=URL.createObjectURL(upload);
    change("portrait",url);
    return ()=>URL.revokeObjectURL(url);
  },[upload]);
  function exit(){
    setDraft(null);select("");setUpload(null);notify("");
  }
  function pick(e) {
    if(busy){e.preventDefault();e.stopPropagation();return;}
    if(!draft || e.target.closest(".portrait-switch")) return;
    const hit=e.target.closest("[data-field]");
    if(hit){
      e.preventDefault();e.stopPropagation();
      select(hit.dataset.field);
      if(window.innerWidth<900)hit.scrollIntoView({block:"center"});
    } else select("");
  }
  async function save() {
    const error=validate(content);
    if(error){notify(error);return;}
    const body=new FormData();
    body.set("content",JSON.stringify(content));
    if(upload)body.set("image",upload);
    if(content.portrait===defaults.portrait)body.set("resetPhoto","yes");
    setBusy(true);
    try {
      if (offline) {
        const next={...content};
        if (upload) {
          next.portrait=await new Promise((resolve,reject)=>{
            const reader=new FileReader();
            reader.onload=()=>resolve(reader.result);
            reader.onerror=reject;
            reader.readAsDataURL(upload);
          });
        }
        localStorage.setItem("hero-preview",JSON.stringify(next));
        setSaved(next);exit();notify("Saved in this browser");return;
      }
      const result=await fetch("/api/hero",{method:"PUT",headers:{"x-hero-key":password.current.value.trim()},body});
      const json=await result.json();
      if(!result.ok){notify(json.error);return;}
      setSaved(json);exit();notify("Saved");
    } catch {notify(offline?"Browser storage unavailable or full. Try a smaller image.":"Could not save. Check the server and try again.");}
    finally {setBusy(false);}
  }
  return {enabled,offline,content,saved,editing:!!draft,change,field,select,pick,save,exit,busy,
    password,message,notify,setUpload,start:()=>{setDraft(saved);notify("");}};
}

export function Controls({editor:e}) {
  if(!e.enabled)return null;
  const {content:c,change,field:f}=e;
  if(!e.editing)return <aside className="tools"><span role="status">{e.message}</span><button onClick={e.start}>✎ Edit hero</button></aside>;
  function input(k,label) {
    return <label>{label}<input maxLength={limits[k]||500} value={c[k]} onChange={ev=>change(k,ev.target.value)}/></label>;
  }
  const index=Number(f.slice(4));
  const stat=c.stats[index];
  function updateStat(column,value) {
    change("stats",c.stats.map((row,i)=>i===index?row.map((v,j)=>j===column?value:v):row));
  }
  return <aside className="tools editing" aria-label="Hero editor">
    {f && <fieldset disabled={e.busy} className="inspector" data-side={["portrait","stat2","stat3","linkedin"].includes(f)?"left":"right"} key={f}>
      <div className="flex justify-between items-center"><b>{f.startsWith("stat")?"Counter "+(index+1):f}</b>
        <button onClick={()=>e.select("")}>Done</button></div>
      {f==="roles" && <label>One role per line<textarea rows={5} value={c.roles.join("\n")} onChange={ev=>change("roles",ev.target.value.split("\n"))}/></label>}
      {f==="button" && <>{input("button","Button text")}{input("url","Destination (blank disables link)")}</>}
      {f==="linkedin" && input(f,"Profile URL")}
      {f==="portrait" && <>
        <label>Upload photo · up to 8 MB<input type="file" accept="image/png,image/webp,image/jpeg" onChange={ev=>{
          const file=ev.target.files[0];
          if(!file)return;
          if(file.size>8388608){e.notify("Maximum upload is 8 MB.");ev.target.value="";return;}
          change("avatar",false);e.setUpload(file);
        }}/></label>
        {input("alt","Image description")}
        <label>Hero visual<select value={String(c.avatar)} onChange={ev=>change("avatar",ev.target.value==="true")}>
          <option value="false">{c.portrait ? "Photo" : "No photo"}</option><option value="true">3D Avatar</option>
        </select></label>
        <button onClick={()=>{e.setUpload(null);change("portrait",defaults.portrait);change("avatar",false);}}>Restore anime portrait</button>
      </>}
      {f.startsWith("stat") && <>
        <label>Value<input type="number" min="0" max="9999999" value={stat[0]} onChange={ev=>updateStat(0,ev.target.value===""?"":Number(ev.target.value))}/></label>
        <label>Format<select value={stat[2]} onChange={ev=>updateStat(2,ev.target.value)}>
          <option value="cr">₹1 Cr+ (enter 1)</option><option value="+">500+</option><option value="k+">5k+ (enter 5000)</option><option value="#">#1</option><option value="">Plain number</option>
        </select></label>
        <label>Label<input value={stat[1]} maxLength={60} onChange={ev=>updateStat(1,ev.target.value)}/></label>
      </>}
    </fieldset>}
    <div className="editbar">
      <p role="status">{e.message || "Click text to type. Select a role, button, photo or counter to edit."}</p>
      <div className="flex gap-2">
        {e.offline ? <span className="mr-auto self-center">Browser only</span> : <input type="password" aria-label="Admin key" placeholder="Admin key" ref={e.password}/>}
        <button disabled={e.busy} onClick={e.exit}>Cancel</button>
        <button disabled={e.busy} className="save" onClick={e.save}>{e.busy?"Saving…":"Save"}</button>
      </div>
    </div>
  </aside>;
}
