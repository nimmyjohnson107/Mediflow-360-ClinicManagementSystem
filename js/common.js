function currentUser(){try{return JSON.parse(sessionStorage.getItem("mediflowUser"));}catch{return null;}}
function requireRole(role){const user=currentUser();if(!user||user.role!==role){location.href="../login.html";return null;}return user;}
function logout(){sessionStorage.removeItem("mediflowUser");location.href="../login.html";}
function getRecords(key){try{return JSON.parse(localStorage.getItem("mf_"+key))||[];}catch{return [];}}
function putRecords(key,data){localStorage.setItem("mf_"+key,JSON.stringify(data));}
function safe(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}