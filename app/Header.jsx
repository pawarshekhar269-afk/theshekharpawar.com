"use client";

import { useEffect, useRef, useState } from "react";

const menuLabels = ["About", "Ventures", "Portfolio", "Networking", "Investments"];

export function Header({content,portfolio=false,offline=false}) {
  const [open,setOpen]=useState(false);
  const header=useRef(null);
  const toggle=useRef(null);

  useEffect(()=>{
    if(!open)return;
    function dismiss(event){
      if(event.key==="Escape"){
        setOpen(false);
        toggle.current.focus();
      } else if(event.type==="pointerdown" && !header.current.contains(event.target))setOpen(false);
    }
    document.addEventListener("keydown",dismiss);
    document.addEventListener("pointerdown",dismiss);
    return ()=>{
      document.removeEventListener("keydown",dismiss);
      document.removeEventListener("pointerdown",dismiss);
    };
  },[open]);

  return <header ref={header} className="site-header" onBlur={e=>{
    if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))setOpen(false);
  }}>
    <a href={portfolio ? (offline ? "#home" : "/") : "#home"} aria-label="Shekhar Pawar home" onClick={()=>setOpen(false)}>
      <img className="logo" src="/shekhars-logo.webp" width="72" height="72" alt="Shekhar Pawar"/>
    </a>
    <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="main-menu"
      aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>
      <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        <path d={open?"M5 5L19 19M19 5L5 19":"M3 6H21M3 12H21M3 18H21"}/>
      </svg>
    </button>
    <nav id="main-menu" className={open?"is-open":""} aria-label="Main">
      <a href={portfolio ? (offline ? "#home" : "/") : "#home"} aria-current={portfolio ? undefined : "page"} onClick={()=>setOpen(false)}>Home</a>
      {menuLabels.map(label=>label==="Portfolio" ? (
        <a key={label} href={offline ? "#portfolio" : "/portfolio"} aria-current={portfolio ? "page" : undefined} onClick={()=>setOpen(false)}>{label}</a>
      ) : <span key={label}>{label}</span>)}
    </nav>
    <a className="connect-link" data-field="linkedin" href={content.linkedin}
      onClick={()=>setOpen(false)}>Contact <span aria-hidden="true">↗</span></a>
  </header>;
}
