const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const DB_KEY = "mediflow360_demo_v1";
let state = loadState(), currentUser = null, activePage = "Overview", editing = null, toastTimer;

function seed(){
 return {
  patients:[
   {id:1,name:"Olivia Martin",age:32,gender:"Female",phone:"9876543210",email:"olivia@example.com",blood:"O+",status:"Active"},
   {id:2,name:"Noah Williams",age:45,gender:"Male",phone:"9876543211",email:"noah@example.com",blood:"B+",status:"Active"},
   {id:3,name:"Emma Davis",age:27,gender:"Female",phone:"9876543212",email:"emma@example.com",blood:"A+",status:"Active"}
  ],
  appointments:[
   {id:1,patient:"Olivia Martin",doctor:"Dr. Sarah Thomas",date:todayISO(),time:"09:30",reason:"General check-up",status:"Scheduled"},
   {id:2,patient:"Noah Williams",doctor:"Dr. James Mathew",date:todayISO(),time:"11:00",reason:"Follow-up",status:"Pending"},
   {id:3,patient:"Emma Davis",doctor:"Dr. Sarah Thomas",date:todayISO(),time:"14:00",reason:"Consultation",status:"Completed"}
  ],
  consultations:[
   {id:1,patient:"Olivia Martin",doctor:"Dr. Sarah Thomas",date:todayISO(),diagnosis:"Seasonal allergy",notes:"Routine review",prescription:"Cetirizine",status:"Completed"}
  ],
  labTests:[
   {id:1,patient:"Noah Williams",test:"Complete Blood Count",requestedBy:"Dr. James Mathew",date:todayISO(),result:"",status:"Pending"},
   {id:2,patient:"Emma Davis",test:"Blood Glucose",requestedBy:"Dr. Sarah Thomas",date:todayISO(),result:"92 mg/dL",status:"Completed"}
  ],
  medicines:[
   {id:1,name:"Paracetamol 500mg",category:"Tablet",stock:120,reorder:30,price:2.5,status:"Available"},
   {id:2,name:"Cetirizine 10mg",category:"Tablet",stock:18,reorder:25,price:4,status:"Low"},
   {id:3,name:"Amoxicillin 250mg",category:"Capsule",stock:75,reorder:20,price:6,status:"Available"}
  ],
  users:[
   {id:1,name:"Dr. Sarah Thomas",role:"Doctor",email:"sarah@mediflow.demo",status:"Active"},
   {id:2,name:"Dr. James Mathew",role:"Doctor",email:"james@mediflow.demo",status:"Active"},
   {id:3,name:"Alex Reception",role:"Receptionist",email:"reception@mediflow.demo",status:"Active"},
   {id:4,name:"Mia Joseph",role:"Lab Technician",email:"lab@mediflow.demo",status:"Active"},
   {id:5,name:"Ryan Paul",role:"Pharmacist",email:"pharmacy@mediflow.demo",status:"Active"}
  ]
 };
}
function todayISO(){return new Date().toISOString().slice(0,10)}
function loadState(){try{return JSON.parse(localStorage.getItem(DB_KEY))||seed()}catch{return seed()}}
function saveState(){localStorage.setItem(DB_KEY,JSON.stringify(state))}
function notify(msg,error=false){const t=$("#toast");t.textContent=msg;t.className="toast show"+(error?" error":"");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.className="toast",2600)}
function esc(v=""){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function fmtDate(d){if(!d)return "—";return new Date(d+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
function show(view){["landingView","loginView","appView"].forEach(id=>$("#"+id).classList.toggle("hidden",id!==view))}
function goLogin(){show("loginView")}
["landingLogin","heroLogin","contactLogin"].forEach(id=>$("#"+id).addEventListener("click",goLogin));
$("#backHome").addEventListener("click",()=>show("landingView"));
$("#loginForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#userName").value.trim(),role=$("#userRole").value;if(!name||!role)return;currentUser={name,role};activePage="Overview";$("#topUser").textContent=name;$("#topRole").textContent=role;$("#userAvatar").textContent=name[0].toUpperCase();$("#todayDate").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});show("appView");renderNav();renderPage();notify("Welcome to your "+role+" workspace.");});
$("#logoutBtn").addEventListener("click",()=>{currentUser=null;$("#loginForm").reset();show("landingView");notify("You have signed out.");});
$("#mobileMenu").addEventListener("click",()=>$("#sidebar").classList.toggle("open"));
$("#notificationBtn").addEventListener("click",()=>notify("You are all caught up."));

const navByRole={
 Doctor:[["Overview","▦"],["My Appointments","▣"],["Patients","♙"],["Consultations","✚"],["Laboratory","⚗"]],
 Receptionist:[["Overview","▦"],["Patients","♙"],["Appointments","▣"]],
 "Lab Technician":[["Overview","▦"],["Laboratory","⚗"],["Patients","♙"]],
 Pharmacist:[["Overview","▦"],["Pharmacy","◇"],["Patients","♙"]]
};
function renderNav(){const items=navByRole[currentUser.role]||navByRole.Receptionist;$("#sideNav").innerHTML=items.map(([n,i])=>`<button class="nav-item ${n===activePage?"active":""}" data-page="${esc(n)}"><span>${i}</span>${esc(n)}</button>`).join("");$$(".nav-item").forEach(b=>b.addEventListener("click",()=>{activePage=b.dataset.page;$("#sidebar").classList.remove("open");renderNav();renderPage()}));}
function pageData(){
 const role=currentUser.role;
 if(activePage==="My Appointments")return {title:"My Appointments",desc:"Review your patient schedule and visit details.",type:"appointments"};
 return {title:activePage,desc:({Overview:"Here is what's happening across your clinic today.",Patients:"View and manage registered patient records.",Appointments:"Schedule visits and coordinate doctor availability.",Consultations:"Maintain consultation notes, diagnoses and prescriptions.",Laboratory:"Track requested tests and record laboratory results.",Pharmacy:"Manage medicine inventory and dispensing records.","Staff & Users":"Manage clinic team members and workspace access."})[activePage]||"Manage your clinic workspace.",type:({Patients:"patients",Appointments:"appointments","My Appointments":"appointments",Consultations:"consultations",Laboratory:"labTests",Pharmacy:"medicines","Staff & Users":"users"})[activePage]};
}
function renderPage(){const p=pageData();$("#currentCrumb").textContent=p.title;$("#dashboardContent").innerHTML=activePage==="Overview"?overviewHTML():moduleHTML(p);wirePage();}
function stat(label,value,icon,foot){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${icon}</span></div><div class="stat-value">${value}</div><div class="stat-foot">${foot}</div></div>`}
function overviewHTML(){const r=currentUser.role;let cards=[
 stat("Total patients",state.patients.length,"♙","Registered patient profiles"),
 stat("Appointments today",state.appointments.filter(a=>a.date===todayISO()).length,"▣","Across clinic schedules"),
 stat("Pending lab tests",state.labTests.filter(x=>x.status==="Pending").length,"⚗","Awaiting processing"),
 stat("Low-stock medicines",state.medicines.filter(x=>Number(x.stock)<=Number(x.reorder)).length,"◇","Require stock attention")
 ];
 if(r==="Doctor")cards=[stat("My appointments",state.appointments.length,"▣","Scheduled patient visits"),stat("Patients",state.patients.length,"♙","Available patient records"),stat("Consultations",state.consultations.length,"✚","Recorded consultations"),stat("Lab requests",state.labTests.length,"⚗","Clinic test requests")];
 if(r==="Pharmacist")cards=[stat("Medicine items",state.medicines.length,"◇","Inventory catalogue"),stat("Low-stock items",state.medicines.filter(x=>+x.stock<=+x.reorder).length,"!","Reorder attention"),stat("Total units",state.medicines.reduce((s,m)=>s+(+m.stock||0),0),"▤","Units in stock"),stat("Prescriptions",state.consultations.length,"✚","Consultation records")];
 if(r==="Lab Technician")cards=[stat("Total requests",state.labTests.length,"⚗","Laboratory requests"),stat("Pending tests",state.labTests.filter(x=>x.status==="Pending").length,"◷","Awaiting processing"),stat("Completed tests",state.labTests.filter(x=>x.status==="Completed").length,"✓","Results recorded"),stat("Patients",state.patients.length,"♙","Registered profiles")];
 const recent=state.appointments.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).slice(0,5);
 return `<div class="page-heading"><div><span class="eyebrow">CLINIC OVERVIEW</span><h1>Good ${greeting()}, ${esc(currentUser.name.split(" ")[0])}.</h1><p>${pageData().desc}</p></div><button class="btn btn-primary" data-add="appointments">＋ New appointment</button></div><div class="stat-grid">${cards.join("")}</div><div class="content-grid"><section class="panel"><div class="panel-head"><h3>Upcoming appointments</h3><button class="action-link" data-goto="Appointments">View all →</button></div>${appointmentTable(recent)}</section><section class="panel"><div class="panel-head"><h3>Clinic activity</h3><small>Live demo summary</small></div><div class="quick-list"><div class="quick-item"><span class="quick-icon">♙</span><div><b>Patient records</b><small>${state.patients.length} profiles registered</small><div class="progress-line"><span style="width:${Math.min(100,state.patients.length*12)}%"></span></div></div></div><div class="quick-item"><span class="quick-icon">⚗</span><div><b>Laboratory workflow</b><small>${state.labTests.filter(x=>x.status==="Pending").length} tests waiting for processing</small><div class="progress-line"><span style="width:${state.labTests.length?state.labTests.filter(x=>x.status==="Completed").length/state.labTests.length*100:0}%"></span></div></div></div><div class="quick-item"><span class="quick-icon">◇</span><div><b>Medicine inventory</b><small>${state.medicines.filter(x=>+x.stock<=+x.reorder).length} items at or below reorder level</small><div class="progress-line"><span style="width:${Math.max(8,100-state.medicines.filter(x=>+x.stock<=+x.reorder).length*25)}%"></span></div></div></div></div></section></div>`;
}
function greeting(){const h=new Date().getHours();return h<12?"morning":h<17?"afternoon":"evening"}
const configs={
 patients:{title:"Patients",add:"Add patient",fields:[["name","Full name","text",true],["age","Age","number",true],["gender","Gender","select",true,["Female","Male","Other"]],["phone","Phone number","tel",true],["email","Email address","email"],["blood","Blood group","select",false,["A+","A-","B+","B-","AB+","AB-","O+","O-"]],["status","Status","select",false,["Active","Inactive"]]],cols:["Patient","Age","Gender","Phone","Blood group","Status"]},
 appointments:{title:"Appointments",add:"Book appointment",fields:[["patient","Patient name","text",true],["doctor","Doctor","text",true],["date","Appointment date","date",true],["time","Time","time",true],["reason","Visit reason","text"],["status","Status","select",true,["Scheduled","Pending","Completed","Cancelled"]]],cols:["Patient","Doctor","Date & time","Reason","Status"]},
 consultations:{title:"Consultations",add:"Add consultation",fields:[["patient","Patient name","text",true],["doctor","Doctor","text",true],["date","Consultation date","date",true],["diagnosis","Diagnosis","text",true],["notes","Clinical notes","textarea"],["prescription","Prescription","textarea"],["status","Status","select",true,["In Progress","Completed"]]],cols:["Patient","Doctor","Date","Diagnosis","Status"]},
 labTests:{title:"Laboratory requests",add:"Add lab request",fields:[["patient","Patient name","text",true],["test","Test name","text",true],["requestedBy","Requested by","text"],["date","Request date","date",true],["result","Result / notes","textarea"],["status","Status","select",true,["Pending","In Progress","Completed"]]],cols:["Patient","Test","Requested by","Date","Result","Status"]},
 medicines:{title:"Medicine inventory",add:"Add medicine",fields:[["name","Medicine name","text",true],["category","Category","select",true,["Tablet","Capsule","Syrup","Injection","Other"]],["stock","Available quantity","number",true],["reorder","Reorder level","number",true],["price","Unit price (₹)","number",true]],cols:["Medicine","Category","Stock","Reorder level","Unit price","Status"]},
 users:{title:"Staff & users",add:"Add team member",fields:[["name","Full name","text",true],["role","Role","select",true,["Admin","Doctor","Receptionist","Lab Technician","Pharmacist"]],["email","Email address","email",true],["status","Status","select",true,["Active","Inactive"]]],cols:["Team member","Role","Email","Status"]}
};
function moduleHTML(p){const c=configs[p.type];if(!c)return `<div class="page-heading"><div><span class="eyebrow">MEDIFLOW 360</span><h1>${esc(p.title)}</h1><p>${esc(p.desc)}</p></div></div><section class="panel"><div class="empty-state">This section is not available for your selected workspace.</div></section>`;
 const arr=state[p.type];return `<div class="page-heading"><div><span class="eyebrow">MANAGEMENT WORKSPACE</span><h1>${esc(c.title)}</h1><p>${esc(p.desc)}</p></div><button class="btn btn-primary" data-add="${p.type}">＋ ${esc(c.add)}</button></div><section class="panel"><div class="toolbar"><input id="tableSearch" placeholder="Search ${c.title.toLowerCase()}..." aria-label="Search records"><select id="statusFilter"><option value="">All statuses</option>${["Active","Inactive","Scheduled","Pending","Completed","Cancelled","In Progress","Available","Low"].map(x=>`<option>${x}</option>`).join("")}</select><button class="btn btn-outline" id="exportBtn">↓ Export CSV</button></div><div id="tableMount">${dataTable(p.type,arr)}</div></section>`;
}
function statusTag(s){return `<span class="status ${String(s||"").toLowerCase().replace(/\s/g,"-")}">${esc(s||"—")}</span>`}
function appointmentTable(rows){if(!rows.length)return `<div class="empty-state">No appointments to display.</div>`;return `<div class="table-wrap"><table><thead><tr><th>Patient</th><th>Doctor</th><th>Date & time</th><th>Reason</th><th>Status</th></tr></thead><tbody>${rows.map(a=>`<tr><td><div class="person-cell"><span class="mini-avatar">${esc(a.patient[0]||"P")}</span><b>${esc(a.patient)}</b></div></td><td>${esc(a.doctor)}</td><td>${fmtDate(a.date)} · ${esc(a.time)}</td><td>${esc(a.reason)}</td><td>${statusTag(a.status)}</td></tr>`).join("")}</tbody></table></div>`}
function dataTable(type,rows){if(!rows.length)return `<div class="empty-state">No records found. Add your first record to get started.</div>`;let body=rows.map(r=>{let cells="",id=r.id;
 if(type==="patients")cells=`<td><div class="person-cell"><span class="mini-avatar">${esc(r.name[0])}</span><div><b>${esc(r.name)}</b><small>${esc(r.email||"No email")}</small></div></div></td><td>${esc(r.age)}</td><td>${esc(r.gender)}</td><td>${esc(r.phone)}</td><td>${esc(r.blood||"—")}</td><td>${statusTag(r.status)}</td>`;
 if(type==="appointments")cells=`<td>${esc(r.patient)}</td><td>${esc(r.doctor)}</td><td>${fmtDate(r.date)} · ${esc(r.time)}</td><td>${esc(r.reason||"—")}</td><td>${statusTag(r.status)}</td>`;
 if(type==="consultations")cells=`<td>${esc(r.patient)}</td><td>${esc(r.doctor)}</td><td>${fmtDate(r.date)}</td><td>${esc(r.diagnosis)}</td><td>${statusTag(r.status)}</td>`;
 if(type==="labTests")cells=`<td>${esc(r.patient)}</td><td>${esc(r.test)}</td><td>${esc(r.requestedBy||"—")}</td><td>${fmtDate(r.date)}</td><td>${esc(r.result||"Awaiting result")}</td><td>${statusTag(r.status)}</td>`;
 if(type==="medicines"){const low=+r.stock<=+r.reorder;cells=`<td><b>${esc(r.name)}</b></td><td>${esc(r.category)}</td><td>${esc(r.stock)}</td><td>${esc(r.reorder)}</td><td>₹${Number(r.price||0).toFixed(2)}</td><td>${statusTag(low?"Low":"Available")}</td>`}
 if(type==="users")cells=`<td><b>${esc(r.name)}</b></td><td>${esc(r.role)}</td><td>${esc(r.email)}</td><td>${statusTag(r.status)}</td>`;
 return `<tr data-row="${id}">${cells}<td><button class="action-link" data-edit="${type}:${id}">Edit</button> <button class="action-link" data-delete="${type}:${id}" style="color:#c45b55">Delete</button></td></tr>`;
 }).join("");
 const c=configs[type];return `<div class="table-wrap"><table><thead><tr>${c.cols.map(x=>`<th>${x}</th>`).join("")}<th>Actions</th></tr></thead><tbody>${body}</tbody></table></div>`}
function wirePage(){
 $$("[data-add]").forEach(b=>b.addEventListener("click",()=>openRecord(b.dataset.add)));
 $$("[data-goto]").forEach(b=>b.addEventListener("click",()=>{activePage=b.dataset.goto;renderNav();renderPage()}));
 $$("[data-edit]").forEach(b=>b.addEventListener("click",()=>{const [type,id]=b.dataset.edit.split(":");openRecord(type,Number(id))}));
 $$("[data-delete]").forEach(b=>b.addEventListener("click",()=>{const [type,id]=b.dataset.delete.split(":");if(confirm("Delete this record? This cannot be undone.")){state[type]=state[type].filter(x=>x.id!==Number(id));saveState();renderPage();notify("Record deleted.")}}));
 const search=$("#tableSearch"),filter=$("#statusFilter");if(search)search.addEventListener("input",applyFilters);if(filter)filter.addEventListener("change",applyFilters);
 const ex=$("#exportBtn");if(ex)ex.addEventListener("click",()=>exportCSV(pageData().type));
}
function applyFilters(){const type=pageData().type,term=$("#tableSearch").value.toLowerCase(),status=$("#statusFilter").value;const rows=state[type].filter(r=>JSON.stringify(r).toLowerCase().includes(term)&&(!status||r.status===status||(type==="medicines"&&(status==="Low"?+r.stock<=+r.reorder:status==="Available"?+r.stock>+r.reorder:false))));$("#tableMount").innerHTML=dataTable(type,rows);wireRowActions();}
function wireRowActions(){$$("[data-edit]").forEach(b=>b.addEventListener("click",()=>{const [t,id]=b.dataset.edit.split(":");openRecord(t,+id)}));$$("[data-delete]").forEach(b=>b.addEventListener("click",()=>{const [t,id]=b.dataset.delete.split(":");if(confirm("Delete this record?")){state[t]=state[t].filter(x=>x.id!==+id);saveState();renderPage();notify("Record deleted.")}}))}
function openRecord(type,id=null){const c=configs[type];if(!c)return;editing={type,id};const old=id?state[type].find(x=>x.id===id):{};$("#dialogTitle").textContent=(id?"Edit ":"Add ")+c.title.toLowerCase().replace(/s$/,"");$("#dialogFields").innerHTML=c.fields.map(([key,label,kind,required,opts])=>{const val=old[key]??(key==="date"?todayISO():"");let input=kind==="select"?`<select name="${key}" ${required?"required":""}><option value="">Select ${label.toLowerCase()}</option>${opts.map(o=>`<option ${val===o?"selected":""}>${esc(o)}</option>`).join("")}</select>`:kind==="textarea"?`<textarea name="${key}" ${required?"required":""}>${esc(val)}</textarea>`:`<input type="${kind}" name="${key}" value="${esc(val)}" ${required?"required":""} ${kind==="number"?'min="0"':''}>`;return `<div class="${kind==="textarea"?"field-full":""}"><label>${label}${required?" *":""}</label>${input}</div>`}).join("");$("#recordDialog").showModal();}
$("#recordForm").addEventListener("submit",e=>{if(e.submitter?.value==="cancel")return;e.preventDefault();if(!editing)return;const form=new FormData(e.currentTarget),obj={};configs[editing.type].fields.forEach(([key])=>obj[key]=form.get(key));if(editing.type==="medicines"){obj.stock=Number(obj.stock);obj.reorder=Number(obj.reorder);obj.price=Number(obj.price)}if(editing.type==="patients")obj.age=Number(obj.age);if(editing.id){Object.assign(state[editing.type].find(x=>x.id===editing.id),obj)}else{obj.id=Math.max(0,...state[editing.type].map(x=>x.id))+1;state[editing.type].unshift(obj)}saveState();$("#recordDialog").close();renderPage();notify(editing.id?"Record updated successfully.":"Record added successfully.");editing=null;});
function exportCSV(type){const rows=state[type],keys=Object.keys(configs[type].fields.reduce((a,f)=>(a[f[0]]=1,a),{}));const csv=[keys.join(","),...rows.map(r=>keys.map(k=>`"${String(r[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");const blob=new Blob([csv],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`mediflow-${type}.csv`;a.click();URL.revokeObjectURL(url);notify("CSV export downloaded.")}
show("landingView");