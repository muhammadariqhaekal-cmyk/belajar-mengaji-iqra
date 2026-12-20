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
  const BASES=["iqra1-v1","iqra2-v1","iqra3-v1","iqra4-v1","iq-tulis","iq-act","iq-last","iq-sholat","iq-hafal","iq-doa","iq-game"];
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
