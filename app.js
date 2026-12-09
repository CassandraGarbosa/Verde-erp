const seed = {
 customers:[
  {id:1,name:"Acme Creative Co.",email:"hello@acme.co",phone:"+63 917 234 0182",company:"Acme Creative",status:"Active",joined:"Dec 02, 2026"},
  {id:2,name:"Mila Santos",email:"mila.santos@mail.com",phone:"+63 905 123 7781",company:"Independent",status:"Active",joined:"Nov 28, 2026"},
  {id:3,name:"Northwind Traders",email:"team@northwind.ph",phone:"+63 917 441 9200",company:"Northwind",status:"Pending",joined:"Nov 25, 2026"},
  {id:4,name:"Paolo Reyes",email:"paolo.r@email.com",phone:"+63 998 201 4432",company:"Reyes & Co.",status:"Active",joined:"Nov 19, 2026"},
  {id:5,name:"Studio Amihan",email:"hi@amihan.design",phone:"+63 917 830 1120",company:"Amihan Studio",status:"Inactive",joined:"Nov 14, 2026"}
 ],
 products:[
  {id:1,name:"Creative Strategy Package",sku:"SV-1001",category:"Services",price:"₱18,500",stock:"—",status:"Active"},
  {id:2,name:"Brand Identity Kit",sku:"DG-2040",category:"Digital",price:"₱8,900",stock:"42",status:"Active"},
  {id:3,name:"Annual Support Plan",sku:"SV-1008",category:"Services",price:"₱12,000",stock:"—",status:"Active"},
  {id:4,name:"Studio Notebook",sku:"PH-3002",category:"Merchandise",price:"₱450",stock:"8",status:"Pending"},
  {id:5,name:"Website Starter Kit",sku:"DG-2051",category:"Digital",price:"₱5,500",stock:"26",status:"Active"}
 ],
 employees:[
  {id:1,name:"Sofia Dela Cruz",role:"Operations Lead",department:"Operations",email:"sofia@northstar.ph",status:"Active"},
  {id:2,name:"Ethan Lim",role:"Account Manager",department:"Sales",email:"ethan@northstar.ph",status:"Active"},
  {id:3,name:"Isabel Garcia",role:"Product Designer",department:"Creative",email:"isabel@northstar.ph",status:"Active"},
  {id:4,name:"Noah Villanueva",role:"Finance Associate",department:"Finance",email:"noah@northstar.ph",status:"On leave"},
  {id:5,name:"Ava Mendoza",role:"HR Coordinator",department:"People",email:"ava@northstar.ph",status:"Active"}
 ],
 sales:[
  {id:1,reference:"INV-2026-1042",customer:"Acme Creative Co.",date:"Dec 08, 2026",amount:"₱18,500",method:"Bank transfer",status:"Paid"},
  {id:2,reference:"INV-2026-1041",customer:"Mila Santos",date:"Dec 07, 2026",amount:"₱8,900",method:"GCash",status:"Paid"},
  {id:3,reference:"INV-2026-1040",customer:"Northwind Traders",date:"Dec 06, 2026",amount:"₱12,000",method:"Bank transfer",status:"Pending"},
  {id:4,reference:"INV-2026-1039",customer:"Paolo Reyes",date:"Dec 04, 2026",amount:"₱5,500",method:"Cash",status:"Paid"},
  {id:5,reference:"INV-2026-1038",customer:"Studio Amihan",date:"Dec 02, 2026",amount:"₱450",method:"GCash",status:"Overdue"}
 ]
};
function loadSavedData(){
 try {
  const saved=localStorage.getItem("verdeERPData");
  return saved ? {...structuredClone(seed),...JSON.parse(saved)} : structuredClone(seed);
 } catch(error) {
  console.warn("Saved Verde ERP data could not be read. Loading sample records instead.",error);
  return structuredClone(seed);
 }
}
let data=loadSavedData();
const defaultAccounts = [
 {id:1,name:"Alex Green",email:"superadmin@verdeerp.com",password:"verde123",role:"Super Admin",status:"Active"},
 {id:2,name:"Jamie Cruz",email:"admin@verdeerp.com",password:"admin123",role:"Admin",status:"Active"},
 {id:3,name:"Taylor Reyes",email:"user@verdeerp.com",password:"user123",role:"User",status:"Active"}
];
function loadAccounts(){try{return JSON.parse(localStorage.getItem("verdeERPAccounts"))||structuredClone(defaultAccounts)}catch{return structuredClone(defaultAccounts)}}
let accounts=loadAccounts(), currentUser=null;
const saveAccounts=()=>localStorage.setItem("verdeERPAccounts",JSON.stringify(accounts));
const isSuperAdmin=()=>currentUser?.role==="Super Admin";
const canManageRecords=()=>["Super Admin","Admin"].includes(currentUser?.role);
let currentPage="dashboard", editId=null, currentType=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const save=()=>localStorage.setItem("verdeERPData",JSON.stringify(data));
const pageNames={dashboard:"Overview",customers:"Customers",products:"Products",employees:"Human resources",sales:"Sales & payments",reports:"Reports",users:"User management"};
const configs={
 customers:{title:"Customers",desc:"Manage customer profiles and keep every relationship in view.",button:"Add customer",fields:[["name","Full name"],["email","Email address"],["phone","Phone number"],["company","Company"],["status","Status","select",["Active","Pending","Inactive"]]],cols:[["name","Customer"],["email","Email"],["phone","Phone"],["company","Company"],["status","Status"],["joined","Date added"]]},
 products:{title:"Products",desc:"Keep your services, products, pricing, and availability organized.",button:"Add product",fields:[["name","Product name"],["sku","SKU"],["category","Category"],["price","Price"],["stock","Stock quantity"],["status","Status","select",["Active","Pending","Inactive"]]],cols:[["name","Product"],["sku","SKU"],["category","Category"],["price","Price"],["stock","Stock"],["status","Status"]]},
 employees:{title:"Human resources",desc:"View employee information, roles, departments, and work status.",button:"Add employee",fields:[["name","Employee name"],["role","Job title"],["department","Department"],["email","Work email"],["status","Status","select",["Active","On leave","Inactive"]]],cols:[["name","Employee"],["role","Position"],["department","Department"],["email","Email"],["status","Status"]]},
 sales:{title:"Sales & payments",desc:"Track invoices, payment methods, and transaction status.",button:"Record sale",fields:[["reference","Invoice reference"],["customer","Customer"],["date","Date"],["amount","Amount"],["method","Payment method","select",["Bank transfer","GCash","Cash","Card"]],["status","Status","select",["Paid","Pending","Overdue"]]],cols:[["reference","Reference"],["customer","Customer"],["date","Date"],["amount","Amount"],["method","Method"],["status","Status"]]}
};
function initials(n){return String(n||"").split(/[ @]/).filter(Boolean).slice(0,2).map(x=>x[0]).join("").toUpperCase()}
function status(s){let cls=["Active","Paid"].includes(s)?"":(["Pending","On leave"].includes(s)?"pending":"inactive");return `<span class="status ${cls}">${esc(s)}</span>`}
function heading(title,desc,button){return `<div class="page-heading"><div><span class="eyebrow muted">NORTHSTAR STUDIO / WORKSPACE</span><h1>${title}</h1><p>${desc}</p></div>${button?`<div class="heading-actions"><button class="btn btn-outline" id="exportBtn">↓ Export</button><button class="btn btn-primary" id="addBtn">＋ ${button}</button></div>`:""}</div>`}
function renderDashboard(){
 const totalRevenue="₱245,800",customerCount=data.customers.length,productCount=data.products.length,employeeCount=data.employees.length;
 return `${heading("Good evening, Alex","Here’s what’s happening across your business today.")}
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
function renderUsers(){
 if(!isSuperAdmin()) return `${heading("Access restricted","Only Super Admin accounts can manage system users.")}`;
 const rows=accounts.map(a=>`<tr><td>${esc(a.name)}</td><td>${esc(a.email)}</td><td>${esc(a.role)}</td><td>${status(a.status)}</td><td>${a.id===currentUser.id?"Current account":`<button class="small-action" data-user-delete="${a.id}">Delete</button>`}</td></tr>`).join("");
 return `${heading("User management","Create and manage demo accounts and assign system roles.")}<div class="panel table-panel"><div class="panel-head"><div><h3>System accounts</h3><p>${accounts.length} accounts · Demo-only role controls</p></div><button class="btn btn-primary" id="addUserBtn">＋ Add user</button></div><div class="data-wrap"><table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>${rows}</tbody></table></div></div><div class="panel" style="margin-top:16px"><h3>Role permissions</h3><p><b>Super Admin:</b> full access, including account management.</p><p><b>Admin:</b> manage customers, products, employees, sales, and reports.</p><p><b>User:</b> view dashboard and records without editing or deleting.</p><small>These are front-end demo permissions stored in this browser. They are not secure authentication or server-side authorization.</small></div>`;
}
function render(){
 if(currentPage==="users"&&!isSuperAdmin()) currentPage="dashboard";
 $("#crumb").textContent=pageNames[currentPage];
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===currentPage));
 $("#pageContent").innerHTML=currentPage==="dashboard"?renderDashboard():currentPage==="reports"?renderReports():currentPage==="users"?renderUsers():renderList(currentPage);
 bindPage();
}
function bindPage(){
 const add=$("#addBtn");if(add&&canManageRecords())add.onclick=()=>openModal(currentPage);
 const exp=$("#exportBtn");if(exp&&currentPage!=="users")exp.onclick=()=>exportCSV(currentPage);
 const addUser=$("#addUserBtn");if(addUser&&isSuperAdmin())addUser.onclick=createDemoUser;
 document.querySelectorAll("[data-user-delete]").forEach(b=>b.onclick=()=>deleteDemoUser(Number(b.dataset.userDelete)));
 const search=$("#tableSearch");if(search)search.oninput=()=>{
  const q=search.value.toLowerCase();
  $("#tableContent").innerHTML=tableHTML(currentPage,data[currentPage].filter(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))));
  bindTableActions();
 };
 bindTableActions();
 const vs=$("#viewSales")||$("#allTransactions");if(vs)vs.onclick=()=>navigate("sales");
 document.querySelectorAll("[data-report]").forEach(b=>b.onclick=()=>{let i=Number(b.dataset.report);let types=["sales","customers","products","employees","sales","customers"];let type=types[i];exportCSV(type);toast("Your "+type+" report has been exported.")});
 const f=$("#filterBtn");if(f)f.onclick=()=>toast("Use the search field to filter records by keyword.");
}
function bindTableActions(){
 if(!canManageRecords()) return;
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>openModal(b.dataset.type,Number(b.dataset.edit)));
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{
  if(confirm("Delete this record? This action cannot be undone.")){
   data[b.dataset.type]=data[b.dataset.type].filter(r=>r.id!==Number(b.dataset.delete));
   save();render();toast("Record deleted successfully.");
  }
 });
}
function navigate(page){if(page==="users"&&!isSuperAdmin()){toast("Only Super Admin can manage users.");return}currentPage=page;render();$("#sidebar").classList.remove("mobile-open")}
function openModal(type,id=null){
 currentType=type;editId=id;const c=configs[type],record=id?data[type].find(r=>r.id===id):{};
 $("#modalTitle").textContent=(id?"Edit ":"Add ")+({customers:"customer",products:"product",employees:"employee",sales:"sale"}[type]);
 $("#modalEyebrow").textContent=c.title.toUpperCase()+" / DETAILS";
 $("#modalFields").innerHTML=c.fields.map(([key,label,kind,opts])=>`<div class="${["email","phone","company","department","method"].includes(key)?"field-full":""}"><label>${label}</label>${kind==="select"?`<select name="${key}">${opts.map(o=>`<option ${record[key]===o?"selected":""}>${o}</option>`).join("")}</select>`:`<input name="${key}" value="${esc(record[key]||"")}" ${key==="email"?'type="email"':key==="date"?'type="text"':'type="text"'} placeholder="Enter ${label.toLowerCase()}" required>`}</div>`).join("");
 $("#modalBackdrop").classList.remove("hidden");
}
function closeModal(){$("#modalBackdrop").classList.add("hidden")}
$("#recordForm").onsubmit=e=>{e.preventDefault();if(!canManageRecords()){toast("Your role has view-only access.");return}const values=Object.fromEntries(new FormData(e.target).entries());if(editId){Object.assign(data[currentType].find(r=>r.id===editId),values)}else{values.id=Math.max(0,...data[currentType].map(r=>r.id))+1;if(currentType==="customers")values.joined="Dec 09, 2026";data[currentType].unshift(values)}save();closeModal();render();toast(editId?"Changes saved successfully.":"New record added successfully.");};
function exportCSV(type){const rows=data[type];if(!rows.length){toast("No records to export.");return}const keys=Object.keys(rows[0]);const csv=[keys.join(","),...rows.map(r=>keys.map(k=>`"${String(r[k]??"").replace(/"/g,'""')}"`).join(","))].join("\n");const blob=new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");const url=URL.createObjectURL(blob);a.href=url;a.download=`verde-${type}.csv`;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
let toastTimer;function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function signIn(user){
 currentUser=user;
 $("#loginScreen").classList.add("hidden");$("#app").classList.remove("hidden");
 const profile=$("#profileButton");profile.querySelector("strong").textContent=user.name;profile.querySelector("small").textContent=user.role;
 $("#profileButton").onclick=()=>toast(`Signed in as ${user.name} · ${user.role}`);
 const nav=document.querySelector("#mainNav");
 if(isSuperAdmin()&&!document.querySelector('[data-page="users"]')) nav.insertAdjacentHTML("beforeend",'<div class="nav-label nav-gap">ADMINISTRATION</div><button class="nav-item" data-page="users"><span class="nav-icon">♙</span><span>User management</span></button>');
 if(!isSuperAdmin()){const userNav=document.querySelector('[data-page="users"]');if(userNav)userNav.remove()}
 document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>navigate(b.dataset.page));
 render();
}
function createDemoUser(){
 const name=prompt("New user's full name:");if(!name)return;
 const email=prompt("New user's email address:");if(!email)return;
 if(accounts.some(a=>a.email.toLowerCase()===email.toLowerCase())){toast("That email already has an account.");return}
 const role=prompt("Enter role: Admin or User","User");if(!["Admin","User"].includes(role)){toast("Choose Admin or User. Super Admin accounts cannot be created here.");return}
 const password=prompt("Set a temporary demo password (at least 6 characters):");if(!password||password.length<6){toast("Password must contain at least 6 characters.");return}
 accounts.push({id:Math.max(0,...accounts.map(a=>a.id))+1,name:name.trim(),email:email.trim(),password,role,status:"Active"});saveAccounts();render();toast("Demo account created.");
}
function deleteDemoUser(id){
 const target=accounts.find(a=>a.id===id);if(!target||target.id===currentUser.id)return;
 if(target.role==="Super Admin"&&accounts.filter(a=>a.role==="Super Admin").length===1){toast("At least one Super Admin account must remain.");return}
 if(confirm(`Delete ${target.name}'s demo account?`)){accounts=accounts.filter(a=>a.id!==id);saveAccounts();render();toast("Demo account deleted.")}
}
$("#loginForm").onsubmit=e=>{
 e.preventDefault();const email=$("#loginEmail").value.trim().toLowerCase(),password=$("#loginPassword").value;
 const user=accounts.find(a=>a.email.toLowerCase()===email&&a.password===password&&a.status==="Active");
 if(!user){toast("Invalid demo email or password.");return}signIn(user);
};
$("#togglePassword").onclick=()=>{const p=$("#loginPassword");p.type=p.type==="password"?"text":"password";$("#togglePassword").textContent=p.type==="password"?"Show":"Hide"};
$("#forgotLink").onclick=e=>{e.preventDefault();toast("Demo accounts only. Ask your project administrator to reset the account.")};
$("#closeModal").onclick=closeModal;$("#cancelModal").onclick=closeModal;$("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")closeModal()};
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
document.querySelectorAll(".nav-item").forEach(b=>b.onclick=()=>navigate(b.dataset.page));
$("#collapseSidebar").onclick=()=>$("#sidebar").classList.toggle("collapsed");
$("#mobileMenu").onclick=()=>$("#sidebar").classList.toggle("mobile-open");
$("#globalSearch").onkeydown=e=>{if(e.key==="Enter"){const q=e.target.value.toLowerCase();const match=Object.keys(configs).find(type=>data[type].some(r=>Object.values(r).some(v=>String(v).toLowerCase().includes(q))));if(match){navigate(match);const s=$("#tableSearch");if(s){s.value=q;s.dispatchEvent(new Event("input"))}}else toast("No matching records found.")}};
$("#helpLink").onclick=e=>{e.preventDefault();toast("Help center: use the left menu to explore each module.")};
$("#profileButton").onclick=()=>toast("Signed in as Alex Green · Administrator");
