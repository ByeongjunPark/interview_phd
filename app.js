(function(){
"use strict";
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fmt=s=>{s=Math.max(0,s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const LS={get:(k,d)=>{try{const v=localStorage.getItem("iv_"+k);return v?JSON.parse(v):d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem("iv_"+k,JSON.stringify(v));return true}catch(e){return false}}};
const CTX=window.FACULTY_CONTEXT||{FACULTY:{},CURRIC:{}};

// ---------- panel ----------
const FACULTY_POOL={
FSU:["Songhee Han","Secil Caskurlu","Vanessa Dennen","Bret Staudt Willet","Kadir Kozan"],
IUB:["Kyungbin Kwon","Gamze Ozogul","Thomas Brush","Anne Ottenbreit-Leftwich","Elizabeth Boling"],
PSU:["ChanMin Kim","Marcela Borge","Priya Sharma","Susan Land","Heather Toomey Zimmerman"]
};
// 희망 지도교수는 내 브라우저에만 저장. 패널 맨 앞에 옴
const PANELS={};
function buildPanels(){const adv=LS.get("advisor",{});Object.keys(FACULTY_POOL).forEach(s=>{const pool=FACULTY_POOL[s].slice();const a=adv[s]&&pool.includes(adv[s])?adv[s]:pool[0];const rest=pool.filter(n=>n!==a);PANELS[s]=[{n:a,r:"희망 지도교수"}].concat(rest.map(n=>({n,r:"교수"})))})}
buildPanels();
const myName=()=>(cfg().name||"").trim();
const firstName=()=>myName().split(/\s+/)[0]||"";
const NQ=4,NX=4,LIMIT=120;
const ORDER=[0,3,1,4],XORDER=[2,4,0,1];
// 고정 질문 주제 (면접 스크립트 페이지의 예상 질문에서), 매번 말을 바꿔서 물음
const BANK={
 intro:["So, to start, could you please introduce yourself?","Tell us a bit about yourself, beyond what we can already read in your CV.","Before we get into your research, who are you as an educator, in a couple of minutes?","How would your students describe you, and how would you describe yourself?","Let's start simple. Walk us through who you are and how you got to this point."],
 why:["Why do you want to pursue a PhD, and why in the United States rather than in Korea?","You already have a stable teaching career. What makes you want to leave it for a PhD in the U.S.?","Korea has strong educational technology programs. Why come here instead?","What question pushed you to apply for a doctorate, and why does it need a U.S. program?"],
 interest:["Could you tell us about your research interests? What do you want to study, why does it matter, and how would you study it?","If you had to explain your research to a teacher in one minute, what would you say?","What is the core problem you want to solve in your PhD, and what would your first study look like?","Your statement talks about what learners keep after AI support is gone. What exactly do you mean, and how would you study it?"],
 experience:["Can you walk us through your research experience so far, and what you learned from it?","Which research project are you most proud of, and what was your own role in it?","Tell us about the study behind your writing sample. What did you find, and what would you do differently now?","What kind of research have you actually done yourself, from design to analysis?"],
 fit:["Why do you think you are a good fit to work with {ADV}, and with this program?","Which of {ADV}'s projects would you want to join, and what would you bring to it?","If {ADV} could not take new students, how would your plan change?","What do you know about our faculty's work, and where does your research connect to it?"],
 career:["Looking ahead, what kind of career do you want after you finish the PhD?","Where do you see yourself five years after graduating?","Will you go back to Korea after the PhD, or stay in the U.S.? Why?","How do you plan to stay connected to classrooms and policy after your degree?"],
 phd:["What do you think doctoral-level study is, and how is it different from your master's?","What does it mean to you to be a scholar rather than a practitioner?","Which theoretical tradition do you think you stand closest to, and why?"],
 lesson:["Describe a recent lesson that stood out to you.","Tell us about a lesson with AI that did not go the way you expected.","What is one thing you changed in your teaching because of AI, and what happened?"],
 setback:["Tell us about a time your research didn't go as planned.","Describe a disagreement you had with a collaborator or reviewer, and how you handled it.","What is the biggest mistake you have made in a project, and what did you learn from it?"],
 strength:["What are your strengths and weaknesses as a researcher?","What would your colleagues say is your biggest weakness?","Which research skill do you most need to build here, and how will you build it?"],
 balance:["How will you manage coursework, research, and assistantship duties at the same time?","A PhD is long and often lonely. How will you handle the pressure, especially far from home?","How would you handle being a teaching or research assistant in an American university?"]
};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function commonQuestions(s){
 const adv="Dr. "+PANELS[s][0].n;const KO={intro:"자기소개",why:"왜 미국에서 박사를",interest:"연구 관심사",experience:"연구 경험",fit:"지도교수·프로그램과의 핏",career:"향후 진로",phd:"박사 수준의 공부란",lesson:"인상적인 수업",setback:"계획대로 안 된 연구",strength:"강점과 약점",balance:"수업·연구·조교 병행"};
 const rest=shuffle(Object.keys(BANK).filter(k=>k!=="intro")).slice(0,NQ-1);
 return ["intro"].concat(rest).map((k,i)=>({en:pick(BANK[k]).split("{ADV}").join(adv),ko:KO[k],topic:k,by:k==="fit"?0:ORDER[i],common:true}));
}
const FALLBACK_X=[
 {en:"Let me push back a little. Isn't it possible that relying on AI is simply the new normal, and what you call dependency is just efficiency?",ko:"돌발: 의존이 아니라 효율 아닌가 (반박)"},
 {en:"Suppose in five years AI tutors fade their own support perfectly. Does your research question still matter?",ko:"돌발: 연구 질문이 쓸모없어진다면"},
 {en:"In one sentence, how would you define cognitive residue so that someone could measure it?",ko:"돌발: 핵심 개념 한 문장 정의"},
 {en:"Your master's study had no control group. Why should we believe the effect was real?",ko:"돌발: 통제집단 없는 결과의 신뢰성"},
 {en:"What is a finding in your own field that you think is wrong, and why?",ko:"돌발: 동의하지 않는 연구 결과"},
 {en:"If your first study showed that AI feedback works better than teacher feedback, what would you do with that result?",ko:"돌발: 예상과 반대 결과가 나오면"},
 {en:"What is the last paper you read that changed your mind about something?",ko:"돌발: 최근 생각을 바꾼 논문"}
];
function panelText(s){return PANELS[s].map((p,i)=>(i+1)+". Dr. "+p.n+" ("+(i===0?"the applicant's intended advisor":i===1?"another professor the applicant named":"program faculty")+")").join("; ")}
// 대학 홈페이지에 공개된 교수 사진 주소 (저장소에 사진 파일을 두지 않고 원래 주소에서 불러옴, 안 뜨면 이니셜)
const PHOTOS={
"Songhee Han":"https://annescollege.fsu.edu/sites/default/files/styles/2_3_scale_and_crop_medium/public/person/images/songhee%20han-2.jpg?itok=oE_wUA7l",
"Secil Caskurlu":"https://annescollege.fsu.edu/sites/default/files/styles/2_3_scale_and_crop_medium/public/person/images/SCaskurlu_Headshot-2.jpg?itok=i8cnLtdA",
"Vanessa Dennen":"https://annescollege.fsu.edu/sites/default/files/styles/2_3_scale_and_crop_medium/public/person/images/Vanessa%20Dennen%20%281%29.jpg?itok=RpbIvEiE",
"Bret Staudt Willet":"https://annescollege.fsu.edu/sites/default/files/styles/2_3_scale_and_crop_medium/public/2026-09/Bret%202026sep-rect2.jpg?itok=P0BPXG3n",
"Kadir Kozan":"https://annescollege.fsu.edu/sites/default/files/styles/2_3_scale_and_crop_medium/public/person/images/kadir%20kozan_headshot.jpg?itok=9T4EGMIN",
"Kyungbin Kwon":"https://education.indiana.edu/images/about/directory/profiles/kwon-kyungbin.jpg",
"Gamze Ozogul":"https://education.indiana.edu/images/about/directory/profiles/ozogul-gamze.jpg",
"Thomas Brush":"https://education.indiana.edu/images/about/directory/profiles/brush-thomas-a.jpg",
"Anne Ottenbreit-Leftwich":"https://education.indiana.edu/images/about/directory/profiles/leftwich-anne.jpg",
"Elizabeth Boling":"https://education.indiana.edu/images/about/directory/profiles/boling-elizabeth.jpg",
"ChanMin Kim":"https://ed.psu.edu/sites/default/files/styles/image_crop_150x150/public/2024-03/Kim_ChanMIn.jpg.webp?h=73592418&itok=wn75Qjsn",
"Marcela Borge":"https://ed.psu.edu/sites/default/files/styles/image_crop_150x150/public/2025-10/Borge_Marcela_2025.jpg.webp?h=88ad0d4c&itok=jAUiZx_C",
"Priya Sharma":"https://ed.psu.edu/sites/default/files/styles/image_crop_150x150/public/2026-11/Priya-Sharma.jpg.webp?h=73592418&itok=XqLOy5NU",
"Susan Land":"https://ed.psu.edu/sites/default/files/styles/image_crop_150x150/public/2024-10/sml11.jpg.webp?h=73592418&itok=-khAwjGt",
"Heather Toomey Zimmerman":"https://ed.psu.edu/sites/default/files/styles/image_crop_150x150/public/2026-11/Heather-Zimmerman.jpg.webp?h=73592418&itok=ttK64MV3"
};
function avatar(n){const a=el("div",initials(n),"av");const u=PHOTOS[n];if(u){const im=document.createElement("img");im.alt="Dr. "+n;im.referrerPolicy="no-referrer";im.decoding="async";im.onload=()=>{a.classList.add("ph")};im.onerror=()=>{im.remove()};a.appendChild(im);im.src=u}return a}
function initials(n){const p=n.split(/[\s-]+/).filter(Boolean);return (p[0][0]+(p[p.length-1][0]||"")).toUpperCase()}
function renderPanel(box,s,active){box.textContent="";PANELS[s].forEach((p,i)=>{const d=el("div",null,"prof"+(i===active?" on":""));d.appendChild(avatar(p.n));d.appendChild(el("div","Dr. "+p.n,"nm"));d.appendChild(el("div",p.r,"rl"));box.appendChild(d)})}

// ---------- state ----------
const state={school:null,queue:[],idx:0,log:[],current:null,phase:"idle",inInterview:false,timerId:null,t0:0,stream:null,rec:null,chunks:[],recStartAt:0,recog:null,notes:LS.get("notes",{habits:{},words:{},pron:{}}),docTab:"FSU",voices:[],extrasP:null,ending:false};

// ---------- settings ----------
const MODEL="solar-pro-4";
function cfg(){return LS.get("cfg",{key:"",proxy:"",name:"",token:""})}
function loadCfg(){const c=cfg();$("apiKey").value=c.key||"";$("proxyUrl").value=c.proxy||"";$("myName").value=c.name||"";$("dbToken").value=c.token||"";$("keyState").textContent=c.key?"· 저장됨":"· 아직 없음";if(!c.key)$("keyBox").open=true}
$("saveKey").onclick=()=>{LS.set("cfg",{key:$("apiKey").value.trim(),proxy:$("proxyUrl").value.trim(),name:$("myName").value.trim(),token:$("dbToken").value.trim()});loadCfg();$("keyMsg").textContent="저장했어요."};
$("testKey").onclick=async()=>{$("saveKey").onclick();$("keyMsg").className="muted";$("keyMsg").textContent="확인하는 중…";
 try{const t=await solar("Reply with the single word OK.",{max_tokens:5});$("keyMsg").className="ok";$("keyMsg").textContent="연결됐어요 ("+t.trim().slice(0,20)+")"}
 catch(e){$("keyMsg").className="err";$("keyMsg").textContent=e.message}
 if(dbOn()){dbMsg("DB 확인하는 중…");try{await db("ping");dbMsg("구글 시트 DB 연결됐어요.");dbLoad()}catch(e){dbMsg(e.message,true)}}};

// ---------- Google Sheets DB (Apps Script) ----------
function dbOn(){const c=cfg();return !!(c.proxy&&c.token)}
function dbMsg(t,bad){const m=$("dbMsg");m.textContent=t;m.className=bad?"err":"muted"}
async function db(action,data){const c=cfg();if(!c.proxy||!c.token)throw new Error("DB 주소와 비밀번호를 넣어 주세요.");
 let r;try{r=await fetch(c.proxy,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(Object.assign({token:c.token,action},data||{}))})}catch(e){throw new Error("구글 시트 DB에 연결하지 못했어요. 주소와 배포 권한(모든 사용자)을 확인해 주세요.")}
 let j;try{j=JSON.parse(await r.text())}catch(e){throw new Error("DB 응답을 읽지 못했어요. 웹 앱으로 배포했는지 확인해 주세요.")}
 if(j.error)throw new Error("DB: "+j.error.message);return j}
async function dbLoad(){if(!dbOn())return;try{const j=await db("load");
  if(Array.isArray(j.history)&&j.history.length){const cur=LS.get("history",[]);const seen=new Set(cur.map(x=>x.at));const add=j.history.filter(x=>!seen.has(x.at)).map(slimRec);if(add.length){const m=cur.concat(add).sort((a,b)=>b.at-a.at);let n=40;while(n>0&&!LS.set("history",m.slice(0,n)))n-=5;renderHistory()}}
  if(j.notes&&j.notes.habits){const tot=n=>["habits","words","pron"].reduce((t,k)=>t+Object.values((n&&n[k])||{}).reduce((u,x)=>u+(x.count||0),0),0);if(tot(j.notes)>=tot(state.notes)){state.notes=regroupHabits(j.notes);LS.set("notes",j.notes);renderNotes()}}
  if(j.docs&&typeof j.docs==="object"){const cur=LS.get("docs",{});let ch=false;["FSU","IUB","PSU"].forEach(s=>{const r=j.docs[s];if(!r)return;const d=cur[s]||(cur[s]={});["sop","ws","note"].forEach(f=>{if(!d[f]&&r[f]){d[f]=r[f];if(r[f+"Info"])d[f+"Info"]=r[f+"Info"];ch=true}})});if(!cur.CV&&j.docs.CV){cur.CV=j.docs.CV;cur.CVinfo=j.docs.CVinfo;ch=true}if(ch){LS.set("docs",cur);fillDocs();docsStatus()}}
  // 이 브라우저에만 있던 기록·노트·자료를 시트로 올림
  const remote=new Set((j.history||[]).map(x=>x.at));const mine=LS.get("history",[]).filter(x=>!remote.has(x.at)).sort((a,b)=>a.at-b.at);let up=0;
  for(const r of mine){dbMsg("이 브라우저의 지난 기록을 시트로 올리는 중… ("+(++up)+"/"+mine.length+")");await db("saveRecord",{record:r})}
  const tot=n=>["habits","words","pron"].reduce((t,k)=>t+Object.values((n&&n[k])||{}).reduce((u,x)=>u+(x.count||0),0),0);
  if(tot(state.notes)>tot(j.notes))await db("saveNotes",{notes:state.notes});
  const ld=LS.get("docs",{});if(Object.keys(ld).length&&!(j.docs&&Object.keys(j.docs).length))await db("saveDocs",{docs:ld});
  dbMsg("구글 시트 DB와 맞췄어요 (시트 기록 "+((j.history||[]).length+mine.length)+"회"+(mine.length?", 이번에 "+mine.length+"회 올림":"")+").")}catch(e){dbMsg(e.message,true)}}
let docsTimer=null;
function dbDocs(){if(!dbOn())return;clearTimeout(docsTimer);docsTimer=setTimeout(async()=>{try{await db("saveDocs",{docs:LS.get("docs",{})});dbMsg("자료를 구글 시트에 저장했어요.")}catch(e){dbMsg(e.message,true)}},800)}
function slimRec(r){return Object.assign({},r,{items:(r.items||[]).map(it=>{const o=Object.assign({},it);if(o.fb){o.one_line=o.one_line||o.fb.one_line||"";o.scores=o.scores||o.fb.scores||null;o.model=o.model||o.fb.model_answer||"";delete o.fb}return o})})}

async function solar(prompt,opt){
 const c=cfg();if(!c.key)throw new Error("Upstage API 키가 없어요. 맨 위 준비물에서 넣어 주세요.");
 const payload=Object.assign({model:MODEL,messages:[{role:"user",content:prompt}],temperature:0.6},opt||{});
 let r;
 try{
  try{r=await fetch("https://api.upstage.ai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+c.key},body:JSON.stringify(payload)})}
  catch(e){if(!c.proxy)throw e;r=await fetch(c.proxy,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({key:c.key,payload})})}
 }catch(e){throw new Error(c.proxy?"Upstage에도, 구글 시트 DB 중계에도 연결하지 못했어요.":"브라우저에서 Upstage로 바로 연결이 막혔어요. README대로 구글 시트 DB(Apps Script)를 만들어 주소를 넣어 주세요.")}
 const txt=await r.text();let j;try{j=JSON.parse(txt)}catch(e){throw new Error("응답을 읽지 못했어요: "+txt.slice(0,120))}
 if(j.error)throw new Error("Upstage 오류: "+(j.error.message||JSON.stringify(j.error)).slice(0,160));
 if(!r.ok)throw new Error("Upstage 오류 "+r.status);
 const m=j.choices&&j.choices[0]&&j.choices[0].message;return (m&&m.content)||"";
}
function parseJSON(t){t=String(t).replace(/```json|```/g,"");const m=t.match(/[\[{][\s\S]*[\]}]/);if(!m)throw new Error("no json");return JSON.parse(m[0])}

// ---------- my documents ----------
function docsFor(s){const all=LS.get("docs",{});const d=all[s]||{};return {sop:d.sop||"",ws:d.ws||"",cv:all.CV||"",note:d.note||""}}
function renderDocTabs(){const t=$("docTabs");t.textContent="";["FSU","IUB","PSU"].forEach(s=>{const b=el("button",s,"tab"+(s===state.docTab?" on":""));b.onclick=()=>{state.docTab=s;renderDocTabs();fillDocs()};t.appendChild(b)})}
function info(x){return x&&x.length?x.map(f=>f.name+" · "+f.pages+"쪽 · "+f.chars.toLocaleString()+"자 읽음").join(" / "):"없음"}
function fillDocs(){const all=LS.get("docs",{}),d=all[state.docTab]||{};$("sopBox").value=d.sop||"";$("wsBox").value=d.ws||"";$("cvBox").value=all.CV||"";$("noteBox").value=d.note||"";
 $("sopInfo").textContent=info(d.sopInfo);$("wsInfo").textContent=info(d.wsInfo);$("cvInfo").textContent=info(all.CVinfo);$("docsMsg").textContent=""}
function docsStatus(){const all=LS.get("docs",{});const ok=["FSU","IUB","PSU"].filter(s=>all[s]&&all[s].sop);$("docsState").textContent=ok.length?"· SoP 있음: "+ok.join(", ")+(all.CV?" · CV 있음":" · CV 없음"):"· 아직 없음";if(!ok.length)$("docsBox").open=true}
function saveField(field,text,meta){const all=LS.get("docs",{});if(field==="cv"){all.CV=text;all.CVinfo=meta}else{const d=all[state.docTab]||(all[state.docTab]={});d[field]=text;d[field+"Info"]=meta}return LS.set("docs",all)}
$("saveDocs").onclick=()=>{const all=LS.get("docs",{});const d=all[state.docTab]||(all[state.docTab]={});d.note=$("noteBox").value;$("docsMsg").textContent=LS.set("docs",all)?"메모를 저장했어요.":"저장하지 못했어요.";docsStatus();dbDocs()};
async function b64(f){const buf=new Uint8Array(await f.arrayBuffer());let bin="";for(let i=0;i<buf.length;i+=0x8000)bin+=String.fromCharCode.apply(null,buf.subarray(i,i+0x8000));return btoa(bin)}
// PDF는 Upstage Document Parse로만 읽음
async function upstageParse(f){
 const c=cfg();if(!c.key)throw new Error("Upstage API 키를 먼저 저장해 주세요.");
 let j;
 try{
  try{const fd=new FormData();fd.append("document",f);fd.append("model","document-parse");fd.append("ocr","auto");fd.append("output_formats",'["text"]');const r=await fetch("https://api.upstage.ai/v1/document-digitization",{method:"POST",headers:{"Authorization":"Bearer "+c.key},body:fd});j=await r.json()}
  catch(e){if(!c.proxy)throw e;const r=await fetch(c.proxy,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({key:c.key,parse:{name:f.name,b64:await b64(f)}})});j=await r.json()}
 }catch(e){throw new Error(c.proxy?"Upstage에도, 구글 시트 DB 중계에도 연결하지 못했어요.":"브라우저에서 Upstage로 바로 연결이 막혔어요. 구글 시트 DB 주소가 필요해요.")}
 if(j.error)throw new Error("Upstage: "+(j.error.message||JSON.stringify(j.error)).slice(0,160));
 const ct=j.content||{};let t=(ct.text||ct.markdown||"").trim();
 if(!t)t=(j.elements||[]).map(e=>(e.content&&(e.content.text||e.content.markdown))||"").join("\n").trim();
 if(!t)throw new Error("Upstage가 글자를 돌려주지 않았어요.");
 const pages=(j.usage&&j.usage.pages)||(j.elements||[]).reduce((m,e)=>Math.max(m,e.page||0),0)||"?";
 return {text:t,pages};
}
[["sopFile","sop"],["wsFile","ws"],["cvFile","cv"]].forEach(([fid,field])=>{$(fid).onchange=async e=>{const files=[...e.target.files];e.target.value="";if(!files.length)return;
 const parts=[],meta=[];
 for(const file of files){$("docsMsg").textContent=file.name+" 읽는 중… (20쪽이면 20~40초)";
  try{const r=await upstageParse(file);parts.push(files.length>1?"=== "+file.name.replace(/\.[^.]+$/,"")+" ===\n"+r.text:r.text);meta.push({name:file.name,pages:r.pages,chars:r.text.length})}
  catch(err){$("docsMsg").textContent=file.name+"을 못 읽었어요. "+err.message;return}}
 const ok=saveField(field,parts.join("\n\n"),meta);dbDocs();
 $("docsMsg").textContent=ok?"다 읽고 저장했어요.":"읽었지만 브라우저 저장 공간이 부족해 저장하지 못했어요.";fillDocs();docsStatus()}});

function materials(d,s){return `STATEMENT OF PURPOSE (${s}):\n"""${d.sop||"(not provided)"}"""\n\nWRITING SAMPLE(S) SUBMITTED TO ${s} (may contain more than one, each headed by its file name):\n"""${d.ws||"(not provided)"}"""\n\nCV:\n"""${d.cv||"(not provided)"}"""\n\nAPPLICANT'S CONTEXT NOTES (Korean):\n"""${d.note||""}"""\n\nPROGRAM FACULTY AND THEIR RESEARCH (from official pages):\n"""${CTX.FACULTY[s]||""}"""\n\nPROGRAM CURRICULUM AND MILESTONES (official handbook):\n"""${CTX.CURRIC[s]||""}"""`}

// ---------- step 1, 2 ----------
function show(ids){["step1","step2","step3","summary"].forEach(i=>$(i).classList.toggle("hidden",!ids.includes(i)))}
function pickSchool(s){
 state.school=s;buildPanels();fillAdvisor(s);document.querySelectorAll(".school").forEach(x=>x.classList.toggle("on",x.dataset.school===s));
 renderPanel($("setupPanel"),s,-1);$("setupTitle").textContent="2. "+s+" 면접 준비";
 const m=[];if(!cfg().key)m.push("Upstage API 키가 없으면 돌발 질문은 준비된 질문 중에서 나오고 평가는 안 돼요.");if(!docsFor(s).sop)m.push(s+" SoP가 아직 없어요. 맨 위 \"내 자료\"에 넣어 주세요.");
 if(!(window.SpeechRecognition||window.webkitSpeechRecognition))m.push("이 브라우저는 받아쓰기를 지원하지 않아요. Chrome에서 열어 주세요.");
 $("setupNote").textContent=m.join(" ");
 show(["step1","step2"]);$("step2").scrollIntoView({behavior:"smooth"});
}
document.querySelectorAll(".school").forEach(b=>b.addEventListener("click",()=>pickSchool(b.dataset.school)));
function fillAdvisor(s){const sel=$("advisorSel");sel.textContent="";FACULTY_POOL[s].forEach(n=>{const o=el("option","Dr. "+n);o.value=n;sel.appendChild(o)});sel.value=PANELS[s][0].n}
$("advisorSel").onchange=()=>{const a=LS.get("advisor",{});a[state.school]=$("advisorSel").value;LS.set("advisor",a);buildPanels();renderPanel($("setupPanel"),state.school,-1)};
$("backBtn").onclick=()=>{show(["step1"]);window.scrollTo({top:0,behavior:"smooth"})};

// ---------- voices (speechSynthesis) ----------
function loadVoices(){const v=speechSynthesis.getVoices().filter(x=>/^en[-_](US|GB|AU|CA|IE|IN)/i.test(x.lang));
 const pref=["Google US English","Google UK English Female","Google UK English Male","Microsoft Aria","Microsoft Guy","Microsoft Jenny","Microsoft Ryan","Microsoft Sonia","Samantha","Daniel"];
 v.sort((a,b)=>{const ia=pref.findIndex(p=>a.name.includes(p)),ib=pref.findIndex(p=>b.name.includes(p));return (ia<0?99:ia)-(ib<0?99:ib)});state.voices=v}
if("speechSynthesis" in window){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
function voiceFor(i){const v=state.voices;if(!v.length)return {voice:null,pitch:1};return {voice:v[i%v.length],pitch:[1,1.08,0.92,1.04,0.96][i%5]}}
function speak(text,who){
 return new Promise(res=>{
  if(!("speechSynthesis" in window)){showText(text);setTimeout(res,Math.min(9000,2500+text.split(/\s+/).length*180));return}
  speechSynthesis.cancel();
  const parts=text.match(/[^.!?]+[.!?]*/g)||[text];const vf=voiceFor(who||0);let i=0,done=false;
  const guard=setTimeout(()=>{if(!done){done=true;res()}},Math.max(8000,text.length*120));
  const next=()=>{if(done)return;if(i>=parts.length){done=true;clearTimeout(guard);res();return}
   const u=new SpeechSynthesisUtterance(parts[i++].trim());u.lang="en-US";if(vf.voice)u.voice=vf.voice;u.pitch=vf.pitch;u.rate=0.98;
   u.onend=next;u.onerror=()=>{if(!done){done=true;clearTimeout(guard);res()}};speechSynthesis.speak(u)};
  next();
 });
}
function showText(t){$("qText").textContent=t;$("qText").classList.remove("hidden")}

// ---------- speech recognition ----------
let finalText="",partial="";
function renderAnswer(){$("answerBox").value=(finalText+(partial?" "+partial:"")).trim()}
$("answerBox").addEventListener("input",()=>{finalText=$("answerBox").value;partial=""});
function startRecog(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){$("micNote").textContent="이 브라우저는 받아쓰기를 지원하지 않아요. 답을 직접 쳐 주세요.";return}
 const r=new SR();r.lang="en-US";r.continuous=true;r.interimResults=true;
 r.onresult=e=>{if(state.phase!=="answering")return;let interim="";for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal){finalText+=(finalText&&!/\s$/.test(finalText)?" ":"")+t.trim()}else interim+=t}partial=interim;renderAnswer()};
 r.onerror=e=>{if(e.error==="not-allowed"||e.error==="service-not-allowed"){$("micNote").textContent="마이크가 막혀 있어요. 주소창 왼쪽 아이콘에서 마이크를 허용하고 새로고침해 주세요.";state.recogBlocked=true}};
 r.onend=()=>{if(state.inInterview&&!state.recogBlocked){try{r.start()}catch(e){}}};
 state.recog=r;try{r.start()}catch(e){}
}
function stopRecog(){const r=state.recog;state.recog=null;if(r){r.onend=null;try{r.stop()}catch(e){}}}

// ---------- camera & recording (whole interview) ----------
async function camOn(){
 try{const s=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:true});state.stream=s;$("video").srcObject=s;$("camPh").classList.add("hidden");
  const types=["video/webm;codecs=vp9,opus","video/webm;codecs=vp8,opus","video/webm","video/mp4"];const mt=types.find(t=>MediaRecorder.isTypeSupported(t));
  state.chunks=[];const r=new MediaRecorder(s,Object.assign({videoBitsPerSecond:900000},mt?{mimeType:mt}:{}));r.ondataavailable=e=>{if(e.data&&e.data.size)state.chunks.push(e.data)};r.start(1000);state.rec=r;state.recStartAt=Date.now();$("recBadge").classList.remove("hidden");
 }catch(e){$("camPh").textContent="카메라·마이크를 켜지 못했어요. 주소창 왼쪽 아이콘에서 허용하고 새로고침해 주세요.";}
}
async function camOff(){
 let blob=null;const r=state.rec;state.rec=null;
 if(r&&r.state!=="inactive"){blob=await new Promise(res=>{r.onstop=()=>res(new Blob(state.chunks,{type:(r.mimeType||"video/webm").split(";")[0]}));try{r.stop()}catch(e){res(null)}})}
 if(state.stream){state.stream.getTracks().forEach(t=>t.stop());state.stream=null}
 $("video").srcObject=null;$("recBadge").classList.add("hidden");$("camPh").textContent="카메라를 켜는 중이에요";$("camPh").classList.remove("hidden");
 return blob;
}

// ---------- extra questions ----------
async function generateExtras(s,log){
 const P=PANELS[s];const d=docsFor(s);
 const fb=()=>shuffle(FALLBACK_X).slice(0,NX).map((q,i)=>Object.assign({},q,{by:XORDER[i],extra:true}));
 if(!cfg().key)return fb();
 const past=LS.get("history",[]).flatMap(h=>(h.items||[]).filter(x=>x.extra).map(x=>x.q)).slice(0,30);
 const heard=log.map((x,i)=>`Q${i+1} (${x.ko}): ${x.answer}`).join("\n");
 const plan=XORDER.map((b,i)=>`X${i+1} asked by Dr. ${P[b].n}`).join("; ");
 const prompt=`You are on a PhD admissions interview panel at ${s}: ${panelText(s)}. The applicant${myName()?", "+myName()+",":""} (background in the CV below) has just answered the opening questions. The answers so far (speech-to-text, ignore recognition glitches):
"""${heard||"(none)"}"""

${materials(d,s)}

Now write exactly ${NX} surprise questions, asked in turn: ${plan}. These test how calmly the applicant handles questions he did not prepare for, so each must come from an unexpected angle, and the four must use four different angles from this list: (1) polite but firm pushback on a specific claim he made in an answer above or in his SoP; (2) a hypothetical that breaks his plan, such as an opposite finding, no access to Korean schools, or AI making his question obsolete; (3) a quick, precise demand, such as defining a key term in one sentence or naming how he would measure something; (4) a question rooted in that professor's own research or the program curriculum that he may not have prepared; (5) an ethical or practical dilemma in his planned studies. Stay grounded in his SoP, CV, writing sample(s) and answers. Where an answer above was vague, inconsistent or overclaimed, press on that. Do not repeat the opening questions. The questions are heard only, never read: natural spoken English, one question each, at most two parts, under about 45 words. Sound like a real professor, not a quiz.${past.length?`\nAvoid repeating these earlier questions: ${past.join(" | ")}`:""}

Return ONLY a JSON array of ${NX} objects in order: [{"en":"question","ko":"돌발: 한국어로 이 질문의 요지와 노린 점"}]`;
 try{const t=await Promise.race([solar(prompt),wait(45000).then(()=>{throw new Error("timeout")})]);const arr=parseJSON(t);if(!Array.isArray(arr)||arr.length<NX)throw new Error("bad");return arr.slice(0,NX).map((q,i)=>({en:String(q.en||""),ko:String(q.ko||""),by:XORDER[i],extra:true}))}
 catch(e){return fb()}
}

// ---------- interview ----------
$("enterBtn").onclick=async()=>{
 const s=state.school;state.queue=commonQuestions(s);state.idx=0;state.log=[];state.extrasP=null;state.recogBlocked=false;
 state.inInterview=true;state.phase="idle";state.ending=false;
 $("qText").classList.add("hidden");$("qText").textContent="";$("answerBox").value="";$("micNote").textContent="";
 renderPanel($("livePanel"),s,-1);$("whoLbl").textContent="패널이 입장하는 중이에요";
 show(["step3"]);window.scrollTo({top:$("step3").offsetTop-10,behavior:"smooth"});
 await camOn();startRecog();
 renderPanel($("livePanel"),s,0);$("whoLbl").textContent="Dr. "+PANELS[s][0].n;$("phaseLbl").textContent="인사";
 await speak("Hi"+(firstName()?" "+firstName():"")+", thank you for joining us today. There are five of us on the panel, and we will take turns asking questions. Please keep each answer to about two minutes. Let's begin.",0);
 if(state.inInterview)runQuestion();
};
async function runQuestion(){
 const q=state.queue[state.idx];state.current=q;const myIdx=state.idx;const p=PANELS[state.school][q.by||0];
 $("qProgress").textContent="질문 "+(state.idx+1)+" / "+(NQ+NX)+" · "+(q.extra?"돌발 질문 "+(state.idx-NQ+1)+"/"+NX:"고정 질문 "+(state.idx+1)+"/"+NQ);
 $("qText").classList.add("hidden");$("qText").textContent="";
 renderPanel($("livePanel"),state.school,q.by||0);$("whoLbl").textContent="Dr. "+p.n+" · 질문 중";
 finalText="";partial="";$("answerBox").value="";
 $("doneBtn").disabled=true;$("replayBtn").disabled=true;state.phase="asking";$("phaseLbl").textContent="질문 듣는 중";$("micNote").textContent="";
 clearInterval(state.timerId);$("timer").textContent="0:00";$("timer").className="timer";$("bar").style.width="0%";$("overNote").classList.add("hidden");
 await wait(700);q.askedAt=Date.now();
 await speak(q.en,q.by||0);
 if(!state.inInterview||state.idx!==myIdx)return;
 startAnswer();
}
function startAnswer(){
 finalText="";partial="";$("answerBox").value="";
 state.phase="answering";$("phaseLbl").textContent="답변 시간";
 $("whoLbl").textContent=$("whoLbl").textContent.replace(/ · .*$/,"")+" · 답을 기다리는 중";
 $("doneBtn").disabled=false;$("replayBtn").disabled=false;
 if(!state.recogBlocked)$("micNote").textContent=state.recog?"말하면 바로 받아 적혀요. 다 말했으면 Enter.":"답을 직접 쳐 주세요.";
 state.t0=Date.now();clearInterval(state.timerId);
 state.timerId=setInterval(()=>{const t=Math.floor((Date.now()-state.t0)/1000);$("timer").textContent=fmt(t);$("bar").style.width=Math.min(100,t/LIMIT*100)+"%";$("timer").className="timer"+(t>=LIMIT?" over":t>=LIMIT-20?" warn":"");if(t>=LIMIT&&$("overNote").classList.contains("hidden")){$("overNote").classList.remove("hidden");$("phaseLbl").textContent="2분 지났어요"}},250);
}
const elapsed=()=>Math.round((Date.now()-state.t0)/1000);
$("replayBtn").onclick=async()=>{
 if(!state.inInterview||state.phase!=="answering")return;
 state.phase="replay";$("replayBtn").disabled=true;
 await speak(state.current.en,state.current.by||0);
 if(state.phase==="replay"){state.phase="answering";$("replayBtn").disabled=false}
};
document.addEventListener("keydown",e=>{if(!state.inInterview||state.phase!=="answering")return;const typing=e.target&&e.target.tagName==="TEXTAREA";if(e.key==="Enter"&&(!typing||e.ctrlKey||e.metaKey)){e.preventDefault();finishAnswer()}});
async function finishAnswer(){
 if(!state.current||(state.phase!=="answering"&&state.phase!=="replay"))return;
 $("doneBtn").disabled=true;$("replayBtn").disabled=true;
 const secs=elapsed();clearInterval(state.timerId);speechSynthesis.cancel();$("overNote").classList.add("hidden");
 state.phase="closing";$("phaseLbl").textContent="답변 마무리";
 await wait(900);// 마지막 말이 받아 적히도록
 state.phase="idle";
 const q=state.current,answer=$("answerBox").value.trim();
 state.log.push({q:q.en,ko:q.ko,by:q.by||0,extra:!!q.extra,answer:answer||"(답변 없음)",secs,timeUp:secs>LIMIT,fillers:countFillers(answer),at:Math.max(0,Math.round(((q.askedAt||Date.now())-state.recStartAt)/1000))});
 state.idx++;
 if(q.common&&state.idx===NQ-1&&!state.extrasP)state.extrasP=generateExtras(state.school,state.log.slice());
 if(q.common&&state.idx===NQ&&state.inInterview){
  if(!state.extrasP)state.extrasP=generateExtras(state.school,state.log.slice());
  renderPanel($("livePanel"),state.school,-1);$("phaseLbl").textContent="잠시만";$("whoLbl").textContent="교수들이 메모를 맞춰 보는 중";
  const xs=await state.extrasP;if(state.inInterview)state.queue=state.queue.concat(xs);
 }
 if(!state.inInterview)return;
 if(state.idx>=state.queue.length){
  renderPanel($("livePanel"),state.school,0);$("whoLbl").textContent="Dr. "+PANELS[state.school][0].n;$("phaseLbl").textContent="마무리";
  await speak("That's all the questions we have for today. Thank you"+(firstName()?", "+firstName():"")+". We enjoyed talking with you.",0);
  endInterview();return;
 }
 await wait(400);if(state.inInterview)runQuestion();
}
$("doneBtn").onclick=()=>finishAnswer();
$("endBtn").onclick=async()=>{
 if(state.phase==="answering"||state.phase==="replay"){const secs=elapsed();state.phase="closing";await wait(600);const a=$("answerBox").value.trim(),q=state.current;if(a)state.log.push({q:q.en,ko:q.ko,by:q.by||0,extra:!!q.extra,answer:a,secs,timeUp:secs>LIMIT,fillers:countFillers(a),at:Math.max(0,Math.round(((q.askedAt||Date.now())-state.recStartAt)/1000))})}
 endInterview();
};
async function endInterview(){
 if(state.ending)return;state.ending=true;
 state.inInterview=false;state.phase="idle";clearInterval(state.timerId);
 if("speechSynthesis" in window)speechSynthesis.cancel();
 stopRecog();const video=await camOff();renderPanel($("livePanel"),state.school,-1);
 await finish(video);state.ending=false;
}
const FILLERS=["um","uh","erm","like","you know","actually","basically","kind of","sort of","i mean","so yeah"];
function countFillers(t){const low=" "+t.toLowerCase().replace(/[^a-z' ]/g," ")+" ";const out={};FILLERS.forEach(f=>{const n=low.split(" "+f+" ").length-1;if(n)out[f]=n});return out}

// ---------- evaluation ----------
const SCORE_NAMES={content:"내용",doc_fit:"자료 일치",structure:"구조",english:"영어",delivery:"전달"};
async function evalEntry(entry){
 if(entry.answer==="(답변 없음)")return;
 const s=state.school,d=docsFor(s),asker=PANELS[s][entry.by||0];
 const who="Dr. "+asker.n+(entry.extra?" (an additional question drawn from the documents)":" (a standard interview question; judge it against what strong applicants say to this common question, grounded in the applicant's own documents)");
 const wc=entry.answer.split(/\s+/).filter(Boolean).length;
 const N=state.notes;
 const known=Object.values(N.habits).sort((a,b)=>b.count-a.count).slice(0,6).map(h=>h.pattern);
 const knownW=Object.values(N.words).sort((a,b)=>b.count-a.count).slice(0,6).map(w=>w.said+" -> "+w.better);
 const fl=Object.entries(entry.fillers||{}).map(([k,v])=>k+" x"+v).join(", ");
 const prompt=`You are coaching ${myName()||"the applicant"}, a non-native English speaker (background in the CV below), for a U.S. PhD admissions interview at ${s}. Judge as the interviewer ${who} would.

${materials(d,s)}

QUESTION: ${entry.q}
ANSWER (speech-to-text transcript; ignore obvious recognition glitches):
"""${entry.answer}"""
Time used: ${entry.secs} seconds against a 2-minute guideline${entry.timeUp?" (went over 2 minutes)":""}, about ${wc} words.
Filler words counted in the transcript: ${fl||"none detected (the recognizer may drop some)"}.
${known.length?"Habits noted in earlier practice: "+known.join("; ")+". In fixes, say briefly whether any of them came back or improved.":""}
${knownW.length?"Word upgrades suggested before: "+knownW.join("; ")+". Note if the applicant repeated the old wording.":""}

Write all feedback in Korean, casual-polite, direct, no filler. Quote short phrases from the answer when pointing out problems. Check against the SoP, writing sample, and CV: flag contradictions, overclaims, and strong evidence from the documents the answer failed to use. Judge time use for a 2-minute limit. habits: recurring verbal habits only (fillers, hedging, run-on joins, weak openings or endings); empty array if none. english_fixes: word and phrasing upgrades, at most 5. pron_suspects: words in the transcript that look like speech-recognition errors and plausibly signal a mispronunciation; include only ones you are fairly confident about, empty array if none.

Return ONLY JSON:
{"scores":{"content":1-5,"doc_fit":1-5,"structure":1-5,"english":1-5,"delivery":1-5},
"one_line":"한 줄 평",
"strengths":["..."],
"fixes":["구체적으로 고칠 점"],
"doc_check":"SoP·라이팅 샘플·CV와 어긋나거나 빠뜨린 근거 (없으면 빈 문자열)",
"english_fixes":[{"said":"원래 표현","better":"더 나은 표현"}],
"habits":[{"pattern":"다음 중 하나만: 필러, 반복·자기수정, 문장이 길게 이어짐, 마무리가 약함, 모호한 표현, 연결어 남발, 기타","example":"내 답에서 그 버릇이 나온 부분을 받아쓴 그대로 인용 (15단어 이내)","fix":"바로 그 인용을 고쳐 말한 영어 문장 (같은 뜻, 내가 실제로 할 만한 짧은 문장)"}],
"pron_suspects":[{"heard":"받아쓰기에 이상하게 찍힌 단어","likely":"원래 말하려던 단어","tip":"한국어 화자가 흔히 틀리는 발음 요령 한 줄"}],
"model_answer":"An improved English answer that fits in about 90 to 110 seconds of speech (about 180 to 220 words), in the applicant's voice, using only facts from the documents and the answer. No em dashes."}`;
 try{entry.fb=parseJSON(await solar(prompt,{temperature:0.3,response_format:{type:"json_object"}}))}catch(e){entry.err="이 답변은 평가하지 못했어요. ("+e.message+")"}
}
function scoreGrid(scores,suffix){const sc=el("div",null,"scores");Object.keys(SCORE_NAMES).forEach(k=>{const v=scores&&scores[k];if(v==null||isNaN(+v))return;const b=el("div",null,"score");const n=el("div",(+v).toFixed(+v%1?1:0)+" / 5","n");n.style.color=v>=4?"var(--good)":v>=3?"var(--warn)":"var(--bad)";b.appendChild(n);b.appendChild(el("div",SCORE_NAMES[k]+(suffix||""),"t"));sc.appendChild(b)});return sc}
function renderFeedback(body,fb,entry){
 const fl=Object.entries(entry.fillers||{}).map(([k,v])=>k+" "+v+"번").join(", ");
 body.appendChild(el("p","답변 시간 "+fmt(entry.secs)+(entry.timeUp?" (2분 넘김)":"")+(fl?" · 필러 "+fl:"")+(state.videoUrl?" · 영상 "+fmt(entry.at):""),"muted"));
 if(fb.one_line){const p=el("p",fb.one_line);p.style.fontWeight="600";body.appendChild(p)}
 body.appendChild(scoreGrid(fb.scores));
 const list=(t,a)=>{if(!Array.isArray(a)||!a.length)return;body.appendChild(el("h4",t));const ul=el("ul");a.forEach(x=>ul.appendChild(el("li",String(x))));body.appendChild(ul)};
 list("잘한 점",fb.strengths);list("고칠 점",fb.fixes);
 if(fb.doc_check){body.appendChild(el("h4","SoP·라이팅 샘플·CV와 맞춰 볼 점"));body.appendChild(el("p",fb.doc_check))}
 if(Array.isArray(fb.english_fixes)&&fb.english_fixes.length){body.appendChild(el("h4","영어 표현"));const ul=el("ul");fb.english_fixes.forEach(x=>ul.appendChild(el("li",(x.said||"")+"  →  "+(x.better||""))));body.appendChild(ul)}
 if(Array.isArray(fb.habits)&&fb.habits.length){body.appendChild(el("h4","말버릇"));const ul=el("ul");fb.habits.forEach(h=>ul.appendChild(el("li",(h.pattern||"")+(h.example?" (\""+h.example+"\")":"")+(h.fix?"  →  "+h.fix:""))));body.appendChild(ul)}
 if(Array.isArray(fb.pron_suspects)&&fb.pron_suspects.length){body.appendChild(el("h4","발음 의심 단어"));const ul=el("ul");fb.pron_suspects.forEach(p=>ul.appendChild(el("li",(p.heard||"")+" 로 들림 → "+(p.likely||"")+(p.tip?". "+p.tip:""))));body.appendChild(ul)}
 if(fb.model_answer){body.appendChild(el("h4","다듬은 답변 예시 (2분 안)"));body.appendChild(el("div",fb.model_answer,"model"));const b=el("button","예시 답변 듣기","btn");b.style.marginTop="8px";b.onclick=()=>speak(fb.model_answer,0);body.appendChild(b)}
}
async function finish(video){
 show(["summary"]);window.scrollTo({top:$("summary").offsetTop-10,behavior:"smooth"});
 const body=$("sumBody"),items=$("sumItems"),vr=$("videoRow");body.textContent="";items.textContent="";vr.textContent="";
 if(state.videoUrl)URL.revokeObjectURL(state.videoUrl);state.videoUrl=null;
 const stamp=new Date();const fname="interview_"+state.school+"_"+stamp.toISOString().slice(0,16).replace(/[-:T]/g,"")+".webm";
 if(video&&video.size){state.videoUrl=URL.createObjectURL(video);const a=el("a","면접 영상 내 컴퓨터에 저장 ("+(video.size/1048576).toFixed(1)+"MB)","btn primary");a.href=state.videoUrl;a.download=fname;a.style.textDecoration="none";vr.appendChild(a);vr.appendChild(el("span","영상은 저장해야 남아요. 아래 각 질문의 \"영상 n:nn\"이 그 질문이 시작된 시점이에요.","muted"))}
 const done=state.log.filter(x=>x.answer!=="(답변 없음)");
 if(!done.length){body.appendChild(el("p","답한 질문이 없어서 평가할 기록이 없어요.","muted"));return}
 const status=el("p","","muted");body.appendChild(status);
 let overall=null;
 if(cfg().key){
  for(let i=0;i<done.length;i++){status.textContent="답변 "+(i+1)+" / "+done.length+" 평가하는 중이에요…";await evalEntry(done[i])}
  status.textContent="면접 전체 총평을 쓰는 중이에요…";
  const s=state.school,d=docsFor(s);
  const transcript=state.log.map((x,i)=>`Q${i+1}${x.extra?" (surprise)":" (standard)"} by Dr. ${PANELS[s][x.by||0].n}: ${x.q}\nA${i+1} (${x.secs}s${x.timeUp?", over 2 min":""}): ${x.answer}\nScores: ${x.fb?JSON.stringify(x.fb.scores):"none"}`).join("\n\n");
  const prompt=`You ran a mock PhD admissions panel interview for ${s} (a panel of five faculty: ${panelText(s)}) with a 2-minute limit per answer. Questions were heard only, never shown as text. The first six were the standard questions every applicant gets; the three marked additional were drawn from the documents and earlier answers.

${materials(d,s)}

FULL INTERVIEW RECORD:
${transcript}

Evaluate the interview as a whole, in Korean, direct and specific, no filler. In "patterns", say how the standard answers held together as one story and how the applicant handled the additional questions. Return ONLY JSON:
{"overall":1-5,"verdict":"실제 면접이었다면 남을 인상 2~3문장","fit":"이 학교·교수진과의 연구 핏이 답변에서 얼마나 드러났는지","consistency":"답변들이 SoP·라이팅 샘플·CV와 일관됐는지, 어긋난 곳","time":"2분 시간 관리 평가","patterns":["답변 전반에 반복된 강점이나 약점"],"top3":["다음 연습 전에 고칠 3가지"],"questions_to_ask":["Two or three good questions the applicant could ask the panel at the end, in English, each naming the professor it is for"]}`;
  try{overall=parseJSON(await solar(prompt,{temperature:0.3,response_format:{type:"json_object"}}))}catch(e){}
 }
 body.textContent="";
 if(!cfg().key)body.appendChild(el("p","Upstage API 키가 없어 평가 없이 기록만 남겨요.","muted"));
 const avg={};state.log.forEach(x=>{if(x.fb&&x.fb.scores)for(const k in x.fb.scores){const v=+x.fb.scores[k];if(!isNaN(v))(avg[k]=avg[k]||[]).push(v)}});
 const avgS={};for(const k in avg)avgS[k]=avg[k].reduce((a,b)=>a+b,0)/avg[k].length;
 if(overall){if(overall.overall!=null){const p=el("p","종합 "+overall.overall+" / 5");p.style.fontSize="20px";p.style.fontWeight="700";body.appendChild(p)}if(overall.verdict){const p=el("p",overall.verdict);p.style.fontWeight="600";body.appendChild(p)}}
 if(Object.keys(avgS).length)body.appendChild(scoreGrid(avgS," 평균"));
 if(overall){const para=(t,v)=>{if(!v)return;body.appendChild(el("h4",t));body.appendChild(el("p",String(v)))};const list=(t,a)=>{if(!Array.isArray(a)||!a.length)return;body.appendChild(el("h4",t));const ul=el("ul");a.forEach(x=>ul.appendChild(el("li",String(x))));body.appendChild(ul)};
  para("연구 핏",overall.fit);para("자료와의 일관성",overall.consistency);para("시간 관리",overall.time);list("반복된 패턴",overall.patterns);list("다음에 고칠 3가지",overall.top3);list("역질문 후보",overall.questions_to_ask)}
 else if(cfg().key)body.appendChild(el("p","총평은 받지 못했어요. 질문별 평가는 아래에 있어요.","muted"));
 body.appendChild(el("h4","질문별 기록과 평가"));
 state.log.forEach((x,i)=>{
  const box=el("details",null,"qcard");if(i===0)box.open=true;
  box.appendChild(el("summary","Q"+(i+1)+(x.extra?" · 돌발":" · 고정")+" · Dr. "+PANELS[state.school][x.by||0].n+" · "+x.q));
  if(x.ko)box.appendChild(el("p",x.ko,"muted"));
  if(state.videoUrl){const b=el("button","이 질문 영상 보기 ("+fmt(x.at)+")","btn");b.onclick=()=>{let v=box.querySelector("video");if(!v){v=document.createElement("video");v.controls=true;v.src=state.videoUrl;v.style.cssText="width:100%;max-width:480px;border-radius:10px;margin-top:6px;display:block";b.after(v)}v.currentTime=x.at;v.play().catch(()=>{})};box.appendChild(b)}
  box.appendChild(el("h4","내 답변"));box.appendChild(el("p",x.answer));
  const fbDiv=el("div",null,"fb");if(x.fb)renderFeedback(fbDiv,x.fb,x);else if(x.err)fbDiv.appendChild(el("p",x.err,"muted"));box.appendChild(fbDiv);items.appendChild(box);
 });
 mergeNotes(state.log);
 const rec={at:stamp.getTime(),school:state.school,video:video&&video.size?fname:"",items:state.log.map(x=>({q:x.q,ko:x.ko,by:"Dr. "+PANELS[state.school][x.by||0].n,extra:!!x.extra,answer:x.answer,secs:x.secs,at:x.at,one_line:x.fb?x.fb.one_line||"":"",scores:x.fb?x.fb.scores||null:null,model:x.fb?x.fb.model_answer||"":""})),overall:overall||null};
 const h=LS.get("history",[]);h.unshift(rec);while(h.length&&!LS.set("history",h.slice(0,40)))h.pop();renderHistory();
 if(dbOn()){const full=Object.assign({},rec,{items:state.log.map((x,i)=>Object.assign({},rec.items[i],{fb:x.fb||null}))});dbMsg("구글 시트에 저장하는 중…");db("saveRecord",{record:full,notes:state.notes}).then(()=>dbMsg("이번 면접을 구글 시트에 저장했어요.")).catch(e=>dbMsg(e.message,true))}
}
$("againBtn").onclick=()=>pickSchool(state.school);
$("otherBtn").onclick=()=>{show(["step1"]);window.scrollTo({top:0,behavior:"smooth"})};

// ---------- notes ----------
function nkey(s){return String(s||"").toLowerCase().replace(/[^a-z0-9가-힣' ]/g,"").trim().slice(0,60)}
// 말버릇은 정해진 갈래로 묶어서 쌓음 (같은 버릇이 이름만 달리 여러 줄로 늘지 않게)
const HABIT_CATS=[
 {k:"filler",n:"필러",fix:"말이 막히면 like·um 대신 잠깐 멈추기",re:/필러|filler|\blike\b|\bum\b|\buh\b|you know/i},
 {k:"vague",n:"모호한 표현",fix:"대상과 결과를 구체적으로 말하기",re:/모호|vague|추상|구체/i},
 {k:"connector",n:"연결어 남발",fix:"so는 원인과 결과에만, 나열은 and·then으로",re:/연결어|\bso\b|\bbut\b|however/i},
 {k:"repeat",n:"반복·자기수정",fix:"같은 말을 두 번 하지 말고, 틀려도 그대로 이어 가기",re:/반복|자기\s*수정|repeat|restart|self.?correct/i},
 {k:"runon",n:"문장이 길게 이어짐",fix:"한 문장에 생각 하나, 마침표에서 숨 쉬기",re:/run.?on|이어|이음|끊|나열|길게|흐름|접속/i},
 {k:"ending",n:"마무리가 약함",fix:"답 끝에 요점 한 문장을 미리 준비",re:/마무리|맺음|ending|결론|끝/i}
];
const OTHER_CAT={k:"other",n:"기타",fix:""};
function habitCat(pattern){const t=String(pattern||"");return HABIT_CATS.find(c=>c.re.test(t))||OTHER_CAT}
function addHabit(N,pattern,example,fix,n,day){const c=habitCat(pattern);const o=N.habits[c.k]||(N.habits[c.k]={cat:c.k,pattern:c.n,count:0,examples:[],last:""});o.pattern=c.n;o.count+=n;o.last=day||o.last;if(example||fix){o.examples=(o.examples||[]).filter(e=>(e.ex||e)!==example);o.examples.unshift({ex:example||"",fix:fix||""});o.examples=o.examples.slice(0,4)}}
// 예전 형식 노트를 갈래로 다시 묶기
function regroupHabits(N){if(!N||!N.habits)return N;const old=N.habits;if(Object.values(old).every(h=>h.cat))return N;N.habits={};Object.values(old).forEach(h=>{const qf=(()=>{const m=String(h.fix||"").match(/'([^']{8,})'/);return m?m[1]:""})();const exs=(h.examples||[]).map(e=>typeof e==="string"?{ex:e,fix:qf}:e);const c=habitCat(h.pattern);const o=N.habits[c.k]||(N.habits[c.k]={cat:c.k,pattern:c.n,count:0,examples:[],last:""});o.count+=h.count||0;if((h.last||"")>o.last)o.last=h.last;exs.forEach(e=>{if(e.ex&&!o.examples.some(x=>x.ex===e.ex))o.examples.push(e)});o.examples=o.examples.slice(0,4)});try{LS.set("notes",N)}catch(e){}return N}
function mergeNotes(log){
 const N=state.notes,today=new Date().toISOString().slice(0,10);
 log.forEach(x=>{
  Object.entries(x.fillers||{}).forEach(([f,c])=>addHabit(N,"필러","'"+f+"' "+c+"번","",c,today));
  const fb=x.fb;if(!fb)return;
  (fb.habits||[]).forEach(h=>{if(!h||!h.pattern)return;if(habitCat(h.pattern).k==="filler"&&x.fillers&&Object.keys(x.fillers).length)return;addHabit(N,h.pattern,h.example,h.fix,1,today)});
  (fb.english_fixes||[]).forEach(w=>{const k=nkey(w.said);if(!k||!w.better)return;const o=N.words[k]||(N.words[k]={said:w.said,better:w.better,count:0,last:""});o.count++;o.better=w.better;o.last=today});
  (fb.pron_suspects||[]).forEach(p=>{const k=nkey(p.likely);if(!k)return;const o=N.pron[k]||(N.pron[k]={likely:p.likely,heard:[],tip:p.tip||"",count:0,last:""});o.count++;o.last=today;if(p.tip)o.tip=p.tip;if(p.heard&&!o.heard.includes(p.heard)){o.heard.unshift(p.heard);o.heard=o.heard.slice(0,3)}});
 });
 ["habits","words","pron"].forEach(g=>{N[g]=Object.fromEntries(Object.entries(N[g]).sort((a,b)=>b[1].count-a[1].count).slice(0,60))});
 LS.set("notes",N);renderNotes();
}
function renderNotes(){
 const N=regroupHabits(state.notes),b=$("notesBody");
 const H=Object.values(N.habits||{}).sort((a,c)=>c.count-a.count),W=Object.values(N.words||{}).sort((a,c)=>c.count-a.count),P=Object.values(N.pron||{}).sort((a,c)=>c.count-a.count);
 if(!H.length&&!W.length&&!P.length)return;
 b.textContent="";
 if(H.length){b.appendChild(el("h4","말버릇"));const g=el("div",null,"nb-grid");H.forEach(h=>{const c=HABIT_CATS.find(x=>x.k===h.cat)||OTHER_CAT;const card=el("div",null,"nb-card");const top=el("div",null,"nb-top");top.appendChild(el("span",h.pattern,"nb-name"));top.appendChild(el("span",h.count+"번","nb-cnt"));card.appendChild(top);if(c.fix)card.appendChild(el("div",c.fix,"nb-fix"));const ex=(h.examples||[]).filter(e=>e.ex);const row=e=>{const r=el("div",null,"nb-row");r.appendChild(el("div","내 말  “"+e.ex+"”","nb-said"));if(e.fix)r.appendChild(el("div","이렇게  "+e.fix,"nb-better"));return r};if(ex.length){card.appendChild(row(ex[0]));if(ex.length>1){const d=el("details",null,"nb-ex");d.appendChild(el("summary","지난 예 "+(ex.length-1)+"개 더 보기"));ex.slice(1).forEach(e=>d.appendChild(row(e)));card.appendChild(d)}}g.appendChild(card)});b.appendChild(g)}
 if(W.length){b.appendChild(el("h4","더 나은 단어·표현"));const t=el("div",null,"nb-pairs");W.slice(0,20).forEach(w=>{const r=el("div",null,"nb-pair");r.appendChild(el("div",w.said,"nb-said"));r.appendChild(el("div","→ "+w.better+(w.count>1?"  ("+w.count+"번)":""),"nb-better"));t.appendChild(r)});b.appendChild(t)}
 if(P.length){b.appendChild(el("h4","발음 의심 단어"));const t=el("div",null,"nb-pairs");P.slice(0,20).forEach(p=>{const r=el("div",null,"nb-pair");r.appendChild(el("div",p.likely+(p.count>1?"  ("+p.count+"번)":""),"nb-name"));r.appendChild(el("div",(p.heard&&p.heard.length?"“"+p.heard.join("”, “")+"”로 들림":"")+(p.tip?" · "+p.tip:""),"nb-better"));t.appendChild(r)});b.appendChild(t)}
 const reset=el("button","노트 비우기","btn");reset.style.marginTop="10px";
 reset.onclick=()=>{if(!reset.dataset.arm){reset.dataset.arm="1";reset.textContent="한 번 더 누르면 모두 지워져요";return}state.notes={habits:{},words:{},pron:{}};LS.set("notes",state.notes);if(dbOn())db("saveNotes",{notes:state.notes}).catch(e=>dbMsg(e.message,true));b.textContent="";b.appendChild(el("p","아직 노트가 없어요.","muted"))};
 b.appendChild(reset);
}
function renderHistory(){
 const list=LS.get("history",[]),h=$("histBody");if(!list.length)return;h.textContent="";
 list.forEach(r=>{
  const box=el("details",null,"hist-item");const sum=el("summary");sum.style.cursor="pointer";
  sum.textContent=new Date(r.at).toLocaleString("ko-KR",{month:"long",day:"numeric",hour:"2-digit",minute:"2-digit"})+" · "+r.school+(r.overall&&r.overall.overall!=null?" · 종합 "+r.overall.overall+"/5":"");
  box.appendChild(sum);
  if(r.video)box.appendChild(el("p","영상 파일: "+r.video,"muted"));
  if(r.overall&&r.overall.verdict)box.appendChild(el("p",String(r.overall.verdict)));
  if(r.overall&&Array.isArray(r.overall.top3)&&r.overall.top3.length){const ul=el("ul");r.overall.top3.forEach(t=>ul.appendChild(el("li",String(t))));box.appendChild(ul)}
  (r.items||[]).forEach(it=>{const d=el("div");d.style.margin="10px 0";d.appendChild(el("p",(it.by||"")+(it.extra?" · 돌발 질문":" · 고정 질문")+(r.video?" · 영상 "+fmt(it.at||0):""),"muted"));const q=el("p",it.q);q.style.fontWeight="600";d.appendChild(q);d.appendChild(el("p","내 답: "+it.answer,"muted"));if(it.one_line)d.appendChild(el("p","평가: "+it.one_line));if(it.model)d.appendChild(el("div",it.model,"model"));box.appendChild(d)});
  h.appendChild(box);
 });
}
$("exportBtn").onclick=()=>{const data={history:LS.get("history",[]),notes:state.notes,exportedAt:new Date().toISOString()};const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));a.download="interview_backup_"+new Date().toISOString().slice(0,10)+".json";a.click()};
$("importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(Array.isArray(d.history)){const cur=LS.get("history",[]);const seen=new Set(cur.map(x=>x.at));LS.set("history",cur.concat(d.history.filter(x=>!seen.has(x.at))).sort((a,b)=>b.at-a.at).slice(0,40))}if(d.notes&&d.notes.habits){state.notes=d.notes;LS.set("notes",d.notes)}renderHistory();renderNotes();$("backupMsg").textContent="불러왔어요."}catch(err){$("backupMsg").textContent="백업 파일을 읽지 못했어요."}e.target.value=""};

// ---------- init ----------
loadCfg();renderDocTabs();fillDocs();docsStatus();renderNotes();renderHistory();dbLoad();
})();
