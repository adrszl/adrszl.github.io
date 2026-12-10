(()=>{
const API="https://alicja-20-birthday-gate.storestack.workers.dev";
const el=id=>document.getElementById(id);
const form=el("form"),login=el("login"),content=el("content"),error=el("error");
const frame=el("preview-frame"),key="alicja20_admin_session";

async function call(path,body,token){
  const headers={"Content-Type":"application/json"};
  if(token)headers.Authorization="Bearer "+token;
  const response=await fetch(API+path,{method:"POST",headers,body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(data.error||"Błąd połączenia.");
  return data;
}

async function show(token){
  // Validate the 2FA session before mounting the recipient's page.
  await call("/api/admin/content",{},token);
  sessionStorage.setItem(key,token);
  login.hidden=true;
  content.hidden=false;
  const previewUrl="./index.html?admin-preview=1";
  if(frame.getAttribute("src")!==previewUrl)frame.src=previewUrl;
}

function returnToLogin(message){
  sessionStorage.removeItem(key);
  frame.src="about:blank";
  frame.style.height="1100px";
  content.hidden=true;
  login.hidden=false;
  if(message){
    error.textContent=message;
    error.hidden=false;
  }
}

window.addEventListener("message",event=>{
  if(event.origin!==location.origin||event.source!==frame.contentWindow)return;
  const data=event.data;
  if(!data||typeof data!=="object")return;
  if(data.type==="alicja-admin-preview-height"){
    const height=Number(data.height);
    if(Number.isFinite(height)&&height>=500&&height<=15000){
      const nextHeight=Math.ceil(height);
      if(Math.abs(frame.offsetHeight-nextHeight)>2)frame.style.height=nextHeight+"px";
    }
  }else if(data.type==="alicja-admin-preview-error"){
    returnToLogin("Sesja administratora wygasła. Zaloguj się ponownie.");
  }else if(data.type==="alicja-admin-preview-close"){
    returnToLogin();
  }
});

form.addEventListener("submit",async event=>{
  event.preventDefault();
  error.hidden=true;
  el("label").textContent="Weryfikuję…";
  try{
    const result=await call("/api/admin/login",{
      password:el("password").value,
      code:el("code").value
    });
    await show(result.session);
  }catch(e){
    error.textContent=e.message;
    error.hidden=false;
  }finally{
    el("label").textContent="Zaloguj się";
  }
});

el("logout").addEventListener("click",()=>returnToLogin());
const saved=sessionStorage.getItem(key);
if(saved)show(saved).catch(()=>sessionStorage.removeItem(key));
})();