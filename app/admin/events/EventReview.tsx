"use client";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type ReviewEvent = {
  id:number; title:string; ip:string|null; event_date:string|null; end_date:string|null;
  status:string; region:string|null; city:string|null; primary_source_url:string|null; description:string|null;
  event_sources:{source_url:string;source_name:string|null}[]|null;
};
const enabled = process.env.NEXT_PUBLIC_ADMIN_WRITES_ENABLED === "true";
const labels:Record<string,string>={pending:"待審核",published:"已發布",ignored:"已忽略",expired:"已結束"};
function safeLink(value:string|null) { try {const url=new URL(value??""); return url.protocol==="https:"||url.protocol==="http:"?url.href:null;} catch{return null;} }
export default function EventReview({initialEvents}:{initialEvents:ReviewEvent[]}) {
  const [events,setEvents]=useState(initialEvents);
  const [status,setStatus]=useState("pending");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);
  async function review(id:number,next:"published"|"ignored"|"pending") {
    if(!enabled||busy) return;
    setBusy(true);setMessage("");
    try {
      const client=createSupabaseBrowserClient();
      const {data:{user}}=await client.auth.getUser();
      if(!user) throw new Error("登入已失效，請重新登入。");
      const {data:admin}=await client.from("admin_users").select("role").eq("user_id",user.id).maybeSingle();
      if(admin?.role!=="admin") throw new Error("沒有管理員權限。");
      const {data,error}=await client.from("events").update({status:next,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",id).select("id,status").single();
      if(error||!data) throw new Error("審核結果未儲存，請確認管理員權限。");
      setEvents(previous=>previous.map(e=>e.id===id?{...e,status:data.status}:e));setMessage("活動審核結果已儲存。");
    }catch(error){setMessage(error instanceof Error?error.message:"審核失敗。");}
    finally{setBusy(false);}
  }
  return <div className="mt-6">
    {!enabled&&<p className="admin-muted text-sm">測試分支尚未開放正式審核寫入；待審核資料需要管理員專屬讀取政策。</p>}
    {message&&<p className="admin-card mt-4 rounded-xl p-3 text-sm" role="status">{message}</p>}
    <div className="mt-4 flex flex-wrap gap-2">{Object.entries(labels).map(([key,label])=><button key={key} onClick={()=>setStatus(key)} className={status===key?"admin-button rounded-xl px-4 py-2 text-sm font-bold":"admin-card rounded-xl px-4 py-2 text-sm"}>{label}（{events.filter(e=>e.status===key).length}）</button>)}</div>
    <div className="mt-4 space-y-4">{events.filter(e=>e.status===status).map(e=><article key={e.id} className="admin-card rounded-[22px] p-5">
      <div className="flex flex-wrap items-center gap-2"><span className="admin-muted text-xs">{e.ip??"未分類"}</span><h2 className="font-bold">{e.title}</h2></div><p className="admin-muted mt-2 text-sm">{[e.region,e.city,e.event_date,e.end_date].filter(Boolean).join(" ・ ")}</p>
      {e.description&&<p className="mt-3 text-sm whitespace-pre-wrap">{e.description}</p>}
      <div className="mt-3 flex flex-wrap gap-3">{[...(e.primary_source_url?[{source_url:e.primary_source_url,source_name:"原始來源"}]:[]),...(e.event_sources??[])].filter((x,i,a)=>a.findIndex(y=>y.source_url===x.source_url)===i).map(source=>{const url=safeLink(source.source_url);return url?<a key={source.source_url} className="admin-link text-sm font-bold" href={url} target="_blank" rel="noopener noreferrer">{source.source_name||"活動來源"}</a>:null;})}</div>
      <div className="mt-5 flex gap-3">{e.status==="pending"?<><button disabled={!enabled||busy} onClick={()=>void review(e.id,"published")} className="admin-button rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50">核准發布</button><button disabled={!enabled||busy} onClick={()=>void review(e.id,"ignored")} className="admin-link rounded-xl px-4 py-2 text-sm font-bold disabled:opacity-50">忽略</button></>:<button disabled={!enabled||busy} onClick={()=>void review(e.id,"pending")} className="admin-link text-sm font-bold disabled:opacity-50">退回待審核</button>}</div>
      </article>)}</div>
    {!events.some(e=>e.status===status)&&<p className="admin-card mt-5 rounded-[22px] p-8 text-center admin-muted">目前沒有可讀取的{labels[status]}活動。</p>}
  </div>;
}
