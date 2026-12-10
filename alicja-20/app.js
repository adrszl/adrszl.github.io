(() => {
const API="https://alicja-20-birthday-gate.storestack.workers.dev", $=id=>document.getElementById(id), gate=$("gate"),surprise=$("surprise"),error=$("error"),key="alicja20_session",adminKey="alicja20_admin_session",adminPreview=new URLSearchParams(location.search).get("admin-preview")==="1",invite=new URLSearchParams(location.hash.slice(1)).get("invite"),supported=!!(window.PublicKeyCredential&&navigator.credentials);
const b64=v=>Uint8Array.from(atob(v.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0)),enc=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
function options(o){o.challenge=b64(o.challenge);if(o.user?.id)o.user.id=b64(o.user.id);for(const c of o.allowCredentials||o.excludeCredentials||[])c.id=b64(c.id);return o}
function serialize(c){return{id:c.id,rawId:enc(c.rawId),type:c.type,response:{clientDataJSON:enc(c.response.clientDataJSON),attestationObject:c.response.attestationObject?enc(c.response.attestationObject):undefined,authenticatorData:c.response.authenticatorData?enc(c.response.authenticatorData):undefined,signature:c.response.signature?enc(c.response.signature):undefined,userHandle:c.response.userHandle?enc(c.response.userHandle):undefined,transports:c.response.getTransports?c.response.getTransports():[]},clientExtensionResults:c.getClientExtensionResults()}}
async function api(path,body={},session){const h={"Content-Type":"application/json"};if(session)h.Authorization="Bearer "+session;const r=await fetch(API+path,{method:"POST",headers:h,body:JSON.stringify(body)}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||"Nie udało się połączyć z usługą dostępu.");return d}
function fail(m){error.textContent=m;error.hidden=false}
async function content(session){const d=await api("/api/content",{},session);sessionStorage.setItem(key,session);$("message").innerHTML=d.messageHtml;gate.hidden=true;surprise.hidden=false}
let previewHeightSent=false;
function reportPreviewHeight(){
 if(!adminPreview||window.parent===window||previewHeightSent)return;
 const shell=document.querySelector(".shell");
 if(!shell)return;
 const height=Math.ceil(Math.max(shell.scrollHeight,shell.getBoundingClientRect().height));
 if(!Number.isFinite(height)||height<500||height>12000)return;
 previewHeightSent=true;
 window.parent.postMessage({type:"alicja-admin-preview-height",height},location.origin);
}
async function observePreviewHeight(){
 if(!adminPreview||window.parent===window)return;
 // Make the preview intrinsically content-sized. Never observe iframe viewport
 // changes: resizing the parent iframe must not trigger another measurement.
 document.documentElement.classList.add("admin-preview");
 document.body.classList.add("admin-preview");
 document.documentElement.style.minHeight="0";
 document.body.style.minHeight="0";
 const shell=document.querySelector(".shell");
 if(shell)shell.style.minHeight="0";
 const surprise=document.getElementById("surprise");
 if(surprise){surprise.style.minHeight="0";surprise.style.flex="0 0 auto"}
 if(document.fonts?.ready)await document.fonts.ready;
 const images=[...document.images];
 await Promise.all(images.map(img=>{
  if(img.complete)return Promise.resolve();
  return new Promise(resolve=>{
   img.addEventListener("load",resolve,{once:true});
   img.addEventListener("error",resolve,{once:true});
  });
 }));
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
 reportPreviewHeight();
}
async function loadAdminPreview(){const session=sessionStorage.getItem(adminKey);if(!session)throw Error("Brak aktywnej sesji administratora.");const d=await api("/api/admin/content",{},session);$("message").innerHTML=d.messageHtml;gate.hidden=true;surprise.hidden=false;observePreviewHeight()}
function denyAdminPreview(){gate.hidden=true;surprise.hidden=true;const notice=document.createElement("main");notice.style.cssText="min-height:100vh;display:grid;place-items:center;padding:32px;text-align:center;color:#625455;font:14px 'DM Sans',sans-serif;background:#f7efe9";notice.textContent="Podgląd administratora jest dostępny wyłącznie po zalogowaniu do panelu 2FA.";document.body.appendChild(notice);if(window.parent!==window)window.parent.postMessage({type:"alicja-admin-preview-error"},location.origin)}
async function register(){if(!supported)throw Error("Otwórz stronę w Safari na iPhonie z włączonym Face ID.");const {options:o}=await api("/api/register/options",{invite});const c=await navigator.credentials.create({publicKey:options(o)});const d=await api("/api/register/verify",{invite,response:serialize(c)});history.replaceState(null,"",location.pathname);await content(d.session)}
async function login(){if(!supported)throw Error("Otwórz stronę w Safari na iPhonie.");const {options:o}=await api("/api/auth/options");const c=await navigator.credentials.get({publicKey:options(o)});const d=await api("/api/auth/verify",{response:serialize(c)});await content(d.session)}
$("unlock").addEventListener("click",async()=>{error.hidden=true;$("unlock").disabled=true;$("unlock-label").textContent="Chwileczkę…";try{if(invite)await register();else await login()}catch(e){fail(e.name==="NotAllowedError"?"Uwierzytelnianie anulowane. Spróbuj ponownie.":e.message)}finally{$("unlock").disabled=false;$("unlock-label").textContent="Otwórz z Face ID"}});
$("logout").addEventListener("click",()=>{if(adminPreview){if(window.parent!==window)window.parent.postMessage({type:"alicja-admin-preview-close"},location.origin);return}sessionStorage.removeItem(key);surprise.hidden=true;gate.hidden=false});
if(invite){$("unlock-label").textContent="Aktywuj Face ID";$("setup-note").hidden=false}if(!supported)$("gate-hint").textContent="Najlepiej otworzyć stronę w Safari na iPhonie.";
function celebrate(){if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const colors=["#bd7777","#e8b6a8","#d9c18a","#91a77e","#c5a5c9"];for(let i=0;i<90;i++){const piece=document.createElement("i");piece.className="confetti-piece";piece.style.left=(Math.random()*100)+"vw";piece.style.background=colors[i%colors.length];piece.style.setProperty("--drift",((Math.random()-.5)*260)+"px");piece.style.setProperty("--spin",(Math.random()*900+180)+"deg");piece.style.animationDelay=(Math.random()*.55)+"s";piece.style.borderRadius=i%3===0?"50%":"2px";document.body.appendChild(piece);setTimeout(()=>piece.remove(),3600)}}let confettiPlayed=false;const letter=document.getElementById("letter");if(letter&&"IntersectionObserver"in window){const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)&&!confettiPlayed){confettiPlayed=true;celebrate();observer.disconnect()}},{threshold:.18});observer.observe(letter)}
if(adminPreview){loadAdminPreview().catch(denyAdminPreview)}else{const s=sessionStorage.getItem(key);if(s)content(s).catch(()=>sessionStorage.removeItem(key))}
})();