// Verde ERP - Supabase-connected frontend
// The publishable key is intended for browser use. Row Level Security is enforced in Supabase.
const SUPABASE_URL = "https://tnxjpezfaoflmghiaeti.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_550FE-c42eataQV3bgak2w_siz-coc_";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

let data={customers:[],products:[],employees:[],sales:[]};
let currentUser=null, currentPage="dashboard", editId=null, currentType=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const isSuperAdmin=()=>currentUser?.role==="Super Admin";
const canManageRecords=()=>["Super Admin","Admin"].includes(currentUser?.role);
const pageNames={dashboard:"Overview",customers:"Customers",products:"Products",employees:"Human resources",sales:"Sales & payments",reports:"Reports"};
const configs={
 customers:{title:"Customers",desc:"Manage customer profiles and keep every relationship in view.",button:"Add customer",fields:[["name","Full name"],["email","Email address"],["phone","Phone number"],["company","Company"],["status","Status","select",["Active","Pending","Inactive"]]],cols:[["name","Customer"],["email","Email"],["phone","Phone"],["company","Company"],["status","Status"],["joined","Date added"]]},
 products:{title:"Products",desc:"Keep your services, products, pricing, and availability organized.",button:"Add product",fields:[["name","Product name"],["sku","SKU"],["category","Category"],["price","Price"],["stock","Stock quantity"],["status","Status","select",["Active","Pending","Inactive"]]],cols:[["name","Product"],["sku","SKU"],["category","Category"],["price","Price"],["stock","Stock"],["status","Status"]]},
 employees:{title:"Human resources",desc:"View employee information, roles, departments, and work status.",button:"Add employee",fields:[["name","Employee name"],["role","Job title"],["department","Department"],["email","Work email"],["status","Status","select",["Active","On leave","Inactive"]]],cols:[["name","Employee"],["role","Position"],["department","Department"],["email","Email"],["status","Status"]]},
 sales:{title:"Sales & payments",desc:"Track invoices, payment methods, and transaction status.",button:"Record sale",fields:[["reference","Invoice reference"],["customer","Customer"],["date","Date"],["amount","Amount"],["method","Payment method","select",["Bank transfer","GCash","Cash","Card"]],["status","Status","select",["Paid","Pending","Overdue"]]],cols:[["reference","Reference"],["customer","Customer"],["date","Date"],["amount","Amount"],["method","Method"],["status","Status"]]}
};
async function loadRecords(){
 const {data:rows,error}=await supabase.from("erp_records").select("id,record_type,record_data").order("id",{ascending:false});
 if(error) throw error;
 data={customers:[],products:[],employees:[],sales:[]};
 for(const row of rows||[]){if(data[row.record_type]) data[row.record_type].push({id:row.id,...row.record_data});}
}
async function saveRecord(type,id,record){
 const payload={record_type:type,record_data:record};
 const result=id
  ? await supabase.from("erp_records").update(payload).eq("id",id).select("id").single()
  : await supabase.from("erp_records").insert(payload).select("id").single();
 if(result.error) throw result.error;
}
async function deleteRecord(type,id){const {error}=await supabase.from("erp_records").delete().eq("id",id).eq("record_type",type);if(error)throw error;}
async function loadProfile(user){
 const {data:profile,error}=await supabase.from("profiles").select("full_name,role").eq("id",user.id).single();
 if(error) throw error;
 return {id:user.id,email:user.email,name:profile.full_name||user.email,role:profile.role};
}
function showLoginError(message){toast(message);}
function initials(n){return String(n||"").split(/[ @]/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function status(s){let cls=["Active","Paid"].includes(s)?"":(["Pending","On leave"].includes(s)?"pending":"inactive");return `<span class="status ${cls}">${esc(s)}</span>`}
function heading(title,desc,button){return `<div class="page-heading"><div><span class="eyebrow muted">NORTHSTAR STUDIO / WORKSPACE</span><h1>${title}</h1><p>${desc}</p></div>${button?`<div class="heading-actions"><button class="btn btn-outline" id="exportBtn">↓ Export</button><button class="btn btn-primary" id="addBtn">＋ ${button}</button></div>`:""}</div>`}
function renderDashboard(){
 const totalRevenue="₱245,800",customerCount=data.customers.length,productCount=data.products.length,employeeCount=data.employees.length;
 return `${heading(`Good evening, ${esc(currentUser?.name||"there")}`,"Here’s what’s happening across your business today.")}
 <div class="stats-grid">
 ${stat("Total revenue",totalRevenue,"↗ 12.8%","vs. last month","₱")}
 ${stat("Customers",customerCount.toLocaleString(),"↗ 8.2%","vs. last month","♙")}
 ${stat("Active products",productCount.toLocaleString(),"↗ 4.6%","vs. last month","▦")}
 ${stat("Team members",employeeCount.toLocaleString(),"↗ 2.1%","vs. last month","♧")}
 </div>
 <div class="dashboard-grid">
 <div class="panel"><div class="panel-head"><div><h3>Revenue overview</h3><p>Monthly revenue performance</p></div><select class="period"><option>Last 7 months</option><option>This year</option></select></div>
 <div class="chart">${[45,64,51,78,59,88,70].map((v,i)=>`<div class="bar-group"><div class="bar" style="height:${v*.72}%"></div><div class="bar primary" style="height:${v}%"></div><span class="bar-label">${["Jun","Jul","Aug","Sep","Oct","Nov","Dec"][i]}</span></div>`).join("")}</div><div class="legend"><span><i></i> This year</span><span><i class="alt"></i> Previous year</span></div></div>
 <div class="panel"><div class="panel-head"><div><h3>Recent activity</h3><p>Latest updates in your workspace</p></div><button class="small-action" id="viewSales">View all</button></div>
 <div class="activity-list"><div class="activity"><div class="activity-mark">＋</div><div><strong>New customer added</strong><small>Northwind Traders joined</small></div><time>12 min ago</time></div><div class="activity"><div class="activity-mark">₱</div><div><strong>Payment received</strong><small>Invoice INV-2026-1041 paid</small></div><time>1 hr ago</time></div><div class="activity"><div class="activity-mark">▦</div><div><strong>Product updated</strong><small>Brand Identity Kit was edited</small></div><time>3 hrs ago</time></div><div class="activity"><div class="activity-mark">♧</div><div><strong>Team profile updated</strong><small>New role assigned to Sofia</small></div><time>Yesterday</time></div></div></div></div>
 <div class="panel table-panel"><div class="panel-head"><div><h3>Recent transactions</h3><p>A quick look at your latest sales</p></div><button class="small-action" id="allTransactions">See all transactions →</button></div>${tableHTML("sales",data.sales.slice(0,4),false)}</div>`;
}
function stat(label,value,trend,sub,ico){return `<div class="stat-card"><div class="stat-top"><span>${label}</span><span class="stat-icon">${ico}</span></div><div class="stat-value">${value}</div><div class="trend">${trend}<span>${sub}</span></div></div>`}
function tableHTML(type,rows,actions=true){
 const c=configs[type];if(!rows.length)return `<div class="empty-state">No records found. Add your first record to get started.</div>`;
 return `<div class="data-wrap"><table><thead><tr>${c.cols.map(x=>`<th>${x[1].toUpperCase()}</th>`).join("")}${actions?"<th>ACTIONS</th>":""}</tr></thead><tbody>${rows.map(r=>`<tr>${c.cols.map(([key])=>`<td>${key==="name"?`<div class="person-cell"><span class="mini-avatar">${initials(r[key])}</span>${esc(r[key])}</div>`:key==="status"?status(r[key]):esc(r[key]||"—")}</td>`).join("")}${actions?`<td><div class="row-actions"><button class="small-action" data-edit="${r.id}" data-type="${type}">Edit</button><button class="small-action" data-delete="${r.id}" data-type="${type}">Delete</button></div></td>`:""}</tr>`).join("")}</tbody></table></div>`;
}
function renderList(type){
 const c=configs[type];
 return `${heading(c.title,c.desc,canManageRecords()?c.button:null)}<div class="panel table-panel"><div class="panel-head"><div><h3>All ${c.title.toLowerCase()}</h3><p>${data[type].length} records in your workspace</p></div><div class="table-tools"><input class="table-search" id="tableSearch" placeholder="⌕ Search ${c.title.toLowerCase()}..."><button class="btn btn-outline" id="filterBtn">☷ Filter</button></div></div><div id="tableContent">${tableHTML(type,data[type],canManageRecords())}</div></div>`;
}
function renderReports(){return `${heading("Reports & insights","Understand performance and make informed business decisions.")}<div class="report-grid">${[["▤","Sales summary","Review revenue, payment status, and sales performance."],["♙","Customer directory","View customer records and relationship details."],["▦","Product inventory","Check product listings, pricing, and stock levels."],["♧","Employee directory","Review team members, roles, and departments."],["↗","Revenue overview","Explore revenue trends across reporting periods."],["◷","Activity log","Keep track of recent changes in your workspace."]].map((r,i)=>`<div class="report-card"><div class="report-icon">${r[0]}</div><h3>${r[1]}</h3><p>${r[2]}</p><button class="btn btn-outline" data-report="${i}">Generate report →</button></div>`).join("")}</div><div class="panel table-panel"><div class="panel-head"><div><h3>Workspace summary</h3><p>Current record totals</p></div></div><div class="stats-grid">${stat("Customers",data.customers.length,"●","records","♙")}${stat("Products",data.products.length,"●","records","▦")}${stat("Employees",data.employees.length,"●","records","♧")}${stat("Sales",data.sales.length,"●","records","↗")}</div></div>`}

function render(){
 if(!currentUser)return;
 $("#crumb").textContent=pageNames[currentPage]||"Overview";
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===currentPage));
 $("#pageContent").innerHTML=currentPage==="dashboard"?renderDashboard():currentPage==="reports"?renderReports():renderList(currentPage);
 bindPage();
}
function bindPage(){
 const add=$("#addBtn");if(add&&canManageRecords())add.onclick=()=>openModal(currentPage);
 const exp=$("#exportBtn");if(exp)exp.onclick=()=>exportCSV(currentPage);
 const search=$("#tableSearch");if(search)search.oninput=()=>{const q=search.value.toLowerCase();$("#tableContent").innerHTML=tableHTML(currentPage,data[currentPage].filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))),canManageRecords());bindTableActions();};
 bindTableActions();
 const vs=$("#viewSales")||$("#allTransactions");if(vs)vs.onclick=()=>navigate("sales");
 document.querySelectorAll("[data-report]").forEach(b=>b.onclick=()=>{const types=["sales","customers","products","employees","sales","customers"];const type=types[Number(b.dataset.report)];exportCSV(type);toast("Your "+type+" report has been exported.")});
 const f=$("#filterBtn");if(f)f.onclick=()=>toast("Use the search field to filter records by keyword.");
}
function bindTableActions(){
 if(!canManageRecords())return;
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openModal(b.dataset.type,b.dataset.edit));
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this record? This action cannot be undone."))return;try{await deleteRecord(b.dataset.type,b.dataset.delete);await loadRecords();render();toast("Record deleted successfully.")}catch(e){console.error(e);toast("Could not delete record. Check your Supabase policies.")}});
}
function navigate(page){if(!pageNames[page]&&page!=="reports")return;currentPage=page;render();$("#sidebar").classList.remove("mobile-open")}
function openModal(type,id=null){
 currentType=type;editId=id;const c=configs[type],record=id?data[type].find(r=>String(r.id)===String(id)):{};
 $("#modalTitle").textContent=(id?"Edit ":"Add ")+({customers:"customer",products:"product",employees:"employee",sales:"sale"}[type]);
 $("#modalEyebrow").textContent=c.title.toUpperCase()+" / DETAILS";
 $("#modalFields").innerHTML=c.fields.map(([key,label,kind,opts])=>`<div class="${["email","phone","company","department","method"].includes(key)?"field-full":""}"><label>${label}</label>${kind==="select"?`<select name="${key}">${opts.map(o=>`<option ${record[key]===o?"selected":""}>${o}</option>`).join("")}</select>`:`<input name="${key}" value="${esc(record[key]||"")}" ${key==="email"?'type="email"': 'type="text"'} placeholder="Enter ${label.toLowerCase()}" required>`}</div>`).join("");
 $("#modalBackdrop").classList.remove("hidden");
}
function closeModal(){$("#modalBackdrop").classList.add("hidden")}
$("#recordForm").onsubmit=async e=>{e.preventDefault();if(!canManageRecords()){toast("Your role has view-only access.");return;}const values=Object.fromEntries(new FormData(e.target).entries());if(currentType==="customers"&&!editId)values.joined=new Date().toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric"});try{await saveRecord(currentType,editId,values);await loadRecords();closeModal();render();toast(editId?"Changes saved successfully.":"New record added successfully.")}catch(error){console.error(error);toast("Could not save. Check your connection and Supabase policies.")}};
function exportCSV(type){const rows=data[type]||[];if(!rows.length){toast("No records to export.");return;}const keys=Object.keys(rows[0]).filter(k=>k!=="id");const csv=[keys.join(","),...rows.map(r=>keys.map(k=>`"${String(r[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");const blob=new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a"),url=URL.createObjectURL(blob);a.href=url;a.download=`verde-${type}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
let toastTimer;function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),3000)}
async function signIn(sessionUser){
 try{currentUser=await loadProfile(sessionUser);await loadRecords();$("#loginScreen").classList.add("hidden");$("#app").classList.remove("hidden");
 const profile=$("#profileButton");profile.querySelector("strong").textContent=currentUser.name;profile.querySelector("small").textContent=currentUser.role;profile.querySelector(".avatar").textContent=initials(currentUser.name);$(".top-avatar").textContent=initials(currentUser.name);
 profile.onclick=async()=>{if(confirm("Sign out of Verde ERP?")){await supabase.auth.signOut();location.reload();}};
 document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>navigate(b.dataset.page));render();
 }catch(error){console.error(error);await supabase.auth.signOut();toast("Your account profile is missing. Ask the project administrator to set up your profile.")}
}
$("#loginForm").onsubmit=async e=>{e.preventDefault();const button=e.submitter;button.disabled=true;button.textContent="Signing in…";const {data:authData,error}=await supabase.auth.signInWithPassword({email:$("#loginEmail").value.trim(),password:$("#loginPassword").value});button.disabled=false;button.innerHTML='Sign in <span>→</span>';if(error){showLoginError(error.message.includes("Invalid login credentials")?"Incorrect email or password.":error.message);return;}await signIn(authData.user)};
$("#togglePassword").onclick=()=>{const field=$("#loginPassword");field.type=field.type==="password"?"text":"password";$("#togglePassword").textContent=field.type==="password"?"Show":"Hide"};
$("#forgotLink").onclick=async e=>{e.preventDefault();const email=$("#loginEmail").value.trim();if(!email){toast("Enter your email address first.");return;}const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:location.href});toast(error?error.message:"If that email is registered, a password reset link will be sent.")};
$("#closeModal").onclick=closeModal;$("#cancelModal").onclick=closeModal;$("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")closeModal()};
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
$("#collapseSidebar").onclick=()=>$("#sidebar").classList.toggle("collapsed");$("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("mobile-open");
$("#globalSearch").onkeydown=e=>{if(e.key==="Enter"){const q=e.target.value.toLowerCase(),match=Object.keys(configs).find(type=>data[type].some(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))));if(match){navigate(match);const s=$("#tableSearch");if(s){s.value=q;s.dispatchEvent(new Event("input"))}}else toast("No matching records found.")}};
$("#helpLink").onclick=e=>{e.preventDefault();toast("Use the left menu to explore each module.")};
(async()=>{const {data:{session}}=await supabase.auth.getSession();if(session?.user)await signIn(session.user);supabase.auth.onAuthStateChange((_event,session)=>{if(!session){currentUser=null;$("#app").classList.add("hidden");$("#loginScreen").classList.remove("hidden")}})})();
