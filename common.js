/* Pindahan dari alamat lama (Netlify): progres dibawa lewat #iqmig=..., dipasang sekali bila di sini belum ada data */
(function(){try{var h=location.hash;if(h.indexOf("#iqmig=")!==0)return;
 var raw=decodeURIComponent(escape(atob(h.slice(7).replace(/-/g,"+").replace(/_/g,"/")))),d=JSON.parse(raw);
 var has=false;for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k&&(k.indexOf("iq")===0))has=true}
 if(!has&&d&&typeof d==="object")Object.keys(d).forEach(function(k){if(k.indexOf("iq")===0)localStorage.setItem(k,d[k])});
 history.replaceState(null,"",location.pathname+location.search)}catch(e){try{history.replaceState(null,"",location.pathname+location.search)}catch(x){}}})();
/* Belajar Mengaji Iqra' — penyimpanan bersama: profil anak, progres per profil, aktivitas harian.
   Semua data tersimpan di browser/HP masing-masing (localStorage). Profil pertama ("a") memakai
   kunci lama tanpa akhiran supaya progres yang sudah ada tidak hilang. */
(function(){
  const LS={
    get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
    set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},
    del(k){try{localStorage.removeItem(k)}catch(e){}}
  };
  const COLORS=["#e8590c","#1f7ae0","#2b8a3e","#c2255c","#7048e8","#0c8599","#f08c00","#5c7cfa"];
  let P=LS.get("iq-profiles",null);
  if(!P||!P.list||!P.list.length){P={list:[{id:"a",name:"",color:0}],active:"a"};LS.set("iq-profiles",P)}
  if(!P.list.find(p=>p.id===P.active))P.active=P.list[0].id;
  const pad=n=>String(n).padStart(2,"0");
  const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  /* kunci untuk profil tertentu */
  const keyFor=(base,id)=>id==="a"?base:base+":"+id;
  /* semua kunci data milik satu profil (untuk cadangan & hapus) */
  const BASES=["iqra1-v1","iqra2-v1","iqra3-v1","iqra4-v1","iq-tulis","iq-act","iq-last","iq-sholat","iq-hafal","iq-doa","iq-game","iq-buku"];
  const IQ={
    LS,COLORS,
    profiles:()=>P,
    active:()=>P.list.find(p=>p.id===P.active),
    save(){LS.set("iq-profiles",P)},
    key:base=>keyFor(base,P.active),
    keyFor,
    today:()=>dkey(new Date()),
    dkey,
    /* catat aktivitas belajar hari ini + modul terakhir yang dibuka */
    act(mod,label,href){
      const a=LS.get(IQ.key("iq-act"),{}),t=IQ.today();a[t]=(a[t]||0)+1;LS.set(IQ.key("iq-act"),a);
      if(mod){const l=LS.get(IQ.key("iq-last"),{});l[mod]={t:Date.now(),label:label||"",href:href||""};LS.set(IQ.key("iq-last"),l)}
    },
    /* tandai modul dibuka (untuk tombol Lanjutkan), tanpa menambah hitungan streak */
    seen(mod,label,href){const l=LS.get(IQ.key("iq-last"),{});l[mod]={t:Date.now(),label:label||"",href:href||""};LS.set(IQ.key("iq-last"),l)},
    streak(id){
      const a=LS.get(keyFor("iq-act",id||P.active),{});let n=0;const d=new Date();
      if(!a[dkey(d)])d.setDate(d.getDate()-1);
      while(a[dkey(d)]){n++;d.setDate(d.getDate()-1)}
      return n;
    },
    exportProfile(id){
      const p=P.list.find(x=>x.id===id),data={};
      BASES.forEach(b=>{const v=LS.get(keyFor(b,id),null);if(v!=null)data[b]=v});
      const json=JSON.stringify({v:1,name:p.name,color:p.color,data});
      return "IQRA-"+btoa(unescape(encodeURIComponent(json)));
    },
    importProfile(code){
      const raw=String(code).trim().replace(/^IQRA-/,"");
      const o=JSON.parse(decodeURIComponent(escape(atob(raw))));
      if(!o||o.v!==1||!o.data)throw new Error("kode");
      const id="p"+Date.now().toString(36);
      P.list.push({id,name:o.name||"Anak",color:o.color||0});
      Object.keys(o.data).forEach(b=>{if(BASES.includes(b))LS.set(keyFor(b,id),o.data[b])});
      P.active=id;IQ.save();return id;
    },
    removeProfile(id){
      BASES.forEach(b=>LS.del(keyFor(b,id)));
      P.list=P.list.filter(p=>p.id!==id);
      if(!P.list.length)P.list=[{id:"a",name:"",color:0}];
      if(!P.list.find(p=>p.id===P.active))P.active=P.list[0].id;IQ.save();
    }
  };
  window.IQ=IQ;
})();

/* ===== Pemberitahuan versi baru ===== */
(function(){
  var me=document.currentScript, base=me&&me.src?new URL(".",me.src).href:"/";
  var URLV=base+"version.json", cur=null, shown=false;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
  function css(){if(document.getElementById("iqv-css"))return;var s=document.createElement("style");s.id="iqv-css";
    s.textContent='.iqv{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9999;width:min(520px,calc(100% - 24px));box-sizing:border-box;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 14px;background:#F8F4ED;color:#17140F;border:1.5px solid #17140F;border-radius:16px;box-shadow:5px 5px 0 #17140F;font-family:Poppins,system-ui,sans-serif;animation:iqvIn .25s ease-out}'+
    '.iqv .ic{flex:none;width:36px;height:36px;border-radius:50%;background:#E4B23E;border:1.5px solid #17140F;display:grid;place-items:center;font-size:18px}'+
    '.iqv .tx{flex:1;min-width:0;font-size:14px;line-height:1.3}.iqv .tx b{font-weight:700}.iqv .tx small{display:block;color:#6E665C;font-size:12px;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
    '.iqv button{font:inherit;cursor:pointer;border:1.5px solid #17140F}.iqv .go{flex:none;background:#3290F0;color:#fff;font-size:14px;font-weight:500;padding:9px 14px;border-radius:11px;box-shadow:3px 3px 0 #12457A;white-space:nowrap;min-height:40px}'+
    '.iqv .go:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #12457A}.iqv .x{flex:none;background:transparent;border:0;font-size:20px;color:#6E665C;width:32px;height:40px}'+
    '.iqv.ok{background:#0F936A;color:#fff;box-shadow:5px 5px 0 #0B4F39}.iqv.ok .tx small{color:#DDF3EA}'+
    '@keyframes iqvIn{from{opacity:0;transform:translate(-50%,-14px)}}@media (prefers-reduced-motion:reduce){.iqv{animation:none}}';
    document.head.appendChild(s)}
  function esc(t){return String(t||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function bar(html,cls){css();var o=document.querySelector(".iqv");if(o)o.remove();var d=document.createElement("div");d.className="iqv "+(cls||"");d.setAttribute("role","status");d.innerHTML=html;document.body.appendChild(d);return d}
  function get(){return fetch(URLV+"?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).catch(function(){return null})}
  function offer(j){if(shown)return;shown=true;
    var d=bar('<div class="ic">✨</div><div class="tx"><b>Ada versi baru</b>'+(j.catatan?'<small>'+esc(j.catatan)+'</small>':'')+'</div><button class="go">Perbarui</button><button class="x" aria-label="Nanti">×</button>');
    d.querySelector(".go").onclick=function(){ls("iq-ver-note",j.catatan||"");location.reload()};
    d.querySelector(".x").onclick=function(){d.remove();setTimeout(function(){shown=false},30*60*1000)}}
  function check(){get().then(function(j){if(j&&j.v&&cur&&j.v!==cur)offer(j)})}
  function start(){get().then(function(j){if(!j||!j.v)return;cur=j.v;var prev=ls("iq-ver");ls("iq-ver",j.v);
    if(prev&&prev!==j.v){var n=ls("iq-ver-note")||j.catatan||"";ls("iq-ver-note","");
      var d=bar('<div class="ic">✓</div><div class="tx"><b>Aplikasi sudah diperbarui</b>'+(n?'<small>'+esc(n)+'</small>':'')+'</div><button class="x" aria-label="Tutup" style="color:#fff">×</button>',"ok");
      d.querySelector(".x").onclick=function(){d.remove()};setTimeout(function(){d.remove()},5000)}});
    setInterval(check,5*60*1000);
    document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible")check()});
    addEventListener("online",check)}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();
})();

/* ===== Pasang sebagai aplikasi (service worker) ===== */
(function(){try{if(!("serviceWorker" in navigator))return;var me=document.currentScript,base=me&&me.src?new URL(".",me.src).href:"./";
 addEventListener("load",function(){navigator.serviceWorker.register(base+"sw.js").catch(function(){})})}catch(e){}})();
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__iqInstall=e;document.dispatchEvent(new Event("iq-can-install"))});
