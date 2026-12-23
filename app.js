"use strict";
const STORAGE_KEY = "passtool-vault-v1";
let entries = [];
let masterPassword = "";
let revealed = new Set();
const $ = (id) => document.getElementById(id);
const enc = new TextEncoder();
const dec = new TextDecoder();

function b64(bytes){let s="";bytes.forEach(b=>s+=String.fromCharCode(b));return btoa(s);}
function unb64(str){return Uint8Array.from(atob(str),c=>c.charCodeAt(0));}
async function deriveKey(password,salt){
  const base = await crypto.subtle.importKey("raw",enc.encode(password),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:120000,hash:"SHA-256"},base,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);
}
async function encryptVault(password,data){
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password,salt);
  const cipher = await crypto.subtle.encrypt({name:"AES-GCM",iv},key,enc.encode(JSON.stringify(data)));
  return {v:1,salt:b64(salt),iv:b64(iv),data:b64(new Uint8Array(cipher))};
}
async function decryptVault(password,record){
  const key = await deriveKey(password,unb64(record.salt));
  const plain = await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(record.iv)},key,unb64(record.data));
  return JSON.parse(dec.decode(plain));
}
async function save(){
  const record = await encryptVault(masterPassword,entries);
  localStorage.setItem(STORAGE_KEY,JSON.stringify(record));
}
async function createVault(password){
  masterPassword = password;
  entries = [];
  revealed.clear();
  await save();
}
function toast(msg){const t=$("toast");t.textContent=msg;t.hidden=false;setTimeout(()=>t.hidden=true,2200);}
function escapeHtml(s){return String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

function render(){
  const q = $("searchInput").value.trim().toLowerCase();
  const cat = $("categoryFilter").value;
  const favOnly = $("favOnly").checked;
  const cats = [...new Set(entries.map(e=>e.category).filter(Boolean))].sort();
  const current = $("categoryFilter").value;
  $("categoryFilter").innerHTML = '<option value="">All categories</option>' + cats.map(c=>`<option ${c===current?"selected":""}>${escapeHtml(c)}</option>`).join("");
  let list = entries.filter(e=>{
    const hay = `${e.service} ${e.username} ${e.category} ${e.notes}`.toLowerCase();
    return (!q || hay.includes(q)) && (!cat || e.category===cat) && (!favOnly || e.favorite);
  }).sort((a,b)=>(b.favorite-a.favorite)||a.service.localeCompare(b.service));
  $("countText").textContent = `${entries.length} ${entries.length===1?"entry":"entries"}`;
  $("emptyText").hidden = list.length !== 0;
  $("emptyText").textContent = entries.length===0 ? "Your vault is empty. Add your first entry." : "No entries match your search.";
  $("entries").innerHTML = list.map(e=>`
    <article class="entry">
      <div class="entry-head"><div><h3>${e.favorite?'<span class="fav">★</span> ':""}${escapeHtml(e.service)}</h3><p class="meta">${escapeHtml(e.username)}</p></div><span class="pill">${escapeHtml(e.category||"General")}</span></div>
      <div class="secret">${revealed.has(e.id)?escapeHtml(e.password):"••••••••••••"}</div>
      ${e.notes?`<p class="meta">${escapeHtml(e.notes)}</p>`:""}
      <div class="actions">
        <button class="secondary" data-act="reveal" data-id="${e.id}">${revealed.has(e.id)?"Hide":"Reveal"}</button>
        <button class="secondary" data-act="copy" data-id="${e.id}">Copy</button>
        <button class="ghost" data-act="fav" data-id="${e.id}">${e.favorite?"Unfavorite":"Favorite"}</button>
        <button class="ghost" data-act="edit" data-id="${e.id}">Edit</button>
        <button class="danger" data-act="delete" data-id="${e.id}">Delete</button>
      </div>
    </article>`).join("");
}
function showVault(){$("setupScreen").hidden=true;$("lockScreen").hidden=true;$("vaultScreen").hidden=false;render();}
function showSetup(){$("vaultScreen").hidden=true;$("lockScreen").hidden=true;$("setupScreen").hidden=false;}
function lock(){
  entries=[];masterPassword="";revealed.clear();
  $("entries").innerHTML="";$("vaultScreen").hidden=true;$("setupScreen").hidden=true;$("lockScreen").hidden=false;
  $("unlockPassword").value="";$("unlockError").textContent="";
}
function openForm(entry){
  $("entryForm").hidden=false;
  $("formTitle").textContent = entry ? "Edit entry" : "Add entry";
  $("entryId").value = entry?.id || "";
  $("serviceInput").value = entry?.service || "";
  $("usernameInput").value = entry?.username || "";
  $("passwordInput").value = entry?.password || "";
  $("categoryInput").value = entry?.category || "";
  $("notesInput").value = entry?.notes || "";
  $("favoriteInput").checked = !!entry?.favorite;
  $("serviceInput").focus();
}

$("setupForm").addEventListener("submit",async(ev)=>{
  ev.preventDefault();
  const password = $("setupPassword").value;
  const confirmPassword = $("setupConfirm").value;
  if(password.length<4){$("setupError").textContent="Use at least 4 characters.";return;}
  if(password!==confirmPassword){$("setupError").textContent="Passwords do not match.";return;}
  await createVault(password);
  $("setupPassword").value="";$("setupConfirm").value="";$("setupError").textContent="";
  showVault();toast("Vault created");
});
$("unlockForm").addEventListener("submit",async(ev)=>{
  ev.preventDefault();
  const password = $("unlockPassword").value;
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw){showSetup();return;}
    entries = await decryptVault(password,JSON.parse(raw));masterPassword=password;
    $("unlockError").textContent="";showVault();toast("Vault unlocked");
  }catch{entries=[];masterPassword="";$("unlockError").textContent="Wrong master password.";}
});
$("lockBtn").addEventListener("click",()=>{lock();toast("Vault locked");});
$("addBtn").addEventListener("click",()=>openForm(null));
$("cancelForm").addEventListener("click",()=>$("entryForm").hidden=true);
["searchInput","categoryFilter","favOnly"].forEach(id=>$(id).addEventListener("input",render));
$("entryForm").addEventListener("submit",async(ev)=>{
  ev.preventDefault();
  const id = $("entryId").value || `entry-${Date.now()}`;
  const entry = {id,service:$("serviceInput").value.trim(),username:$("usernameInput").value.trim(),password:$("passwordInput").value,category:$("categoryInput").value.trim()||"General",notes:$("notesInput").value.trim(),favorite:$("favoriteInput").checked};
  const i = entries.findIndex(e=>e.id===id);
  if(i>=0) entries[i]=entry; else entries.push(entry);
  await save();$("entryForm").hidden=true;render();toast("Entry saved in this browser");
});
$("entries").addEventListener("click",async(ev)=>{
  const btn = ev.target.closest("button[data-act]");if(!btn)return;
  const entry = entries.find(e=>e.id===btn.dataset.id);if(!entry)return;
  if(btn.dataset.act==="reveal"){revealed.has(entry.id)?revealed.delete(entry.id):revealed.add(entry.id);render();}
  if(btn.dataset.act==="copy"){try{await navigator.clipboard.writeText(entry.password);toast("Password copied");}catch{toast("Copy blocked by browser");}}
  if(btn.dataset.act==="fav"){entry.favorite=!entry.favorite;await save();render();}
  if(btn.dataset.act==="edit"){openForm(entry);}
  if(btn.dataset.act==="delete"){if(confirm(`Delete ${entry.service}?`)){entries=entries.filter(e=>e.id!==entry.id);revealed.delete(entry.id);await save();render();toast("Entry deleted");}}
});
$("changeForm").addEventListener("submit",async(ev)=>{
  ev.preventDefault();
  const next = $("newMaster").value.trim();
  if(next.length<4){$("changeMsg").textContent="Use at least 4 characters.";return;}
  masterPassword=next;await save();$("newMaster").value="";$("changeMsg").textContent="Master password changed in this browser.";
});

(async function init(){
  if(!localStorage.getItem(STORAGE_KEY)){
    showSetup();
  }else{
    lock();
  }
})();
