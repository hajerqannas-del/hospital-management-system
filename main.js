/* =========================
   Main (Auth + Storage + UI)
   ========================= */

const STORAGE_KEYS = {
  auth: "hs_auth",
  patients: "hs_patients",
  appointments: "hs_appointments"
};

function qs(sel, root=document){ return root.querySelector(sel); }
function qsa(sel, root=document){ return [...root.querySelectorAll(sel)]; }

function showToast(message){
  const t = qs("#toast");
  if(!t) return;
  qs("#toastMsg").textContent = message;
  t.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=> t.classList.remove("show"), 2400);
}

function getAuth(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.auth)); }
  catch { return null; }
}
function setAuth(authObj){
  localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(authObj));
}
function clearAuth(){
  localStorage.removeItem(STORAGE_KEYS.auth);
}

function requireAuth(){
  const auth = getAuth();
  if(!auth || !auth.isLoggedIn){
    window.location.href = "login.html";
  }
}

function logout(){
  clearAuth();
  window.location.href = "login.html";
}

/* ----- Seed Data (Only if empty) ----- */
function seedIfEmpty(){
  if(!localStorage.getItem(STORAGE_KEYS.patients)){
    const patients = [
      { id: genId("P"), fullName: "Sara Al-Khatib", gender: "Female", dob: "1998-04-21", phone: "+49 151 234 5678", blood: "A+", city: "Berlin", notes: "Allergy: Penicillin" },
      { id: genId("P"), fullName: "Omar Hassan", gender: "Male", dob: "1989-11-03", phone: "+49 176 111 2233", blood: "O+", city: "Potsdam", notes: "Diabetes Type 2" },
      { id: genId("P"), fullName: "Lina Mansour", gender: "Female", dob: "2002-07-15", phone: "+49 157 777 9900", blood: "B+", city: "Berlin", notes: "Asthma mild" }
    ];
    localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(patients));
  }

  if(!localStorage.getItem(STORAGE_KEYS.appointments)){
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth()+1).padStart(2,"0");
    const dd = String(today.getDate()).padStart(2,"0");
    const date = `${yyyy}-${mm}-${dd}`;

    const appts = [
      { id: genId("A"), patientName: "Sara Al-Khatib", doctor: "Dr. Ahmed", department: "Cardiology", date, time: "10:30", status: "Scheduled", notes: "Follow-up" },
      { id: genId("A"), patientName: "Omar Hassan", doctor: "Dr. Leila", department: "Internal Medicine", date, time: "12:00", status: "In Progress", notes: "Check labs" },
      { id: genId("A"), patientName: "Lina Mansour", doctor: "Dr. Nour", department: "Pulmonology", date, time: "15:15", status: "Scheduled", notes: "Asthma review" }
    ];
    localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appts));
  }
}

function loadPatients(){
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.patients) || "[]");
}
function savePatients(arr){
  localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(arr));
}

function loadAppointments(){
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.appointments) || "[]");
}
function saveAppointments(arr){
  localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(arr));
}

function genId(prefix="ID"){
  return `${prefix}-${Math.random().toString(16).slice(2,6).toUpperCase()}${Date.now().toString().slice(-4)}`;
}

/* ----- Active Nav ----- */
function setActiveNav(){
  const path = (window.location.pathname.split("/").pop() || "dashboard.html").toLowerCase();
  qsa(".nav a").forEach(a => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    a.classList.toggle("active", href === path);
  });
}

/* ----- Sidebar Footer User ----- */
function hydrateUser(){
  const auth = getAuth();
  const nameEl = qs("#userName");
  const roleEl = qs("#userRole");
  if(auth && nameEl) nameEl.textContent = auth.name || "User";
  if(auth && roleEl) roleEl.textContent = auth.role || "Staff";
}

/* ----- Modal helpers ----- */
function openModal(id){
  const el = qs(id);
  if(!el) return;
  el.classList.add("show");
  el.setAttribute("aria-hidden", "false");
}
function closeModal(id){
  const el = qs(id);
  if(!el) return;
  el.classList.remove("show");
  el.setAttribute("aria-hidden", "true");
}

/* ----- Attach common actions ----- */
function wireCommon(){
  const logoutBtn = qs("#logoutBtn");
  if(logoutBtn) logoutBtn.addEventListener("click", logout);

  const modalBackdrops = qsa(".modal-backdrop");
  modalBackdrops.forEach(bd => {
    bd.addEventListener("click", (e)=>{
      if(e.target === bd){ bd.classList.remove("show"); }
    });
  });

  document.addEventListener("keydown", (e)=>{
    if(e.key === "Escape"){
      qsa(".modal-backdrop.show").forEach(m => m.classList.remove("show"));
    }
  });
}

/* ----- Init for app pages ----- */
function initAppPage(){
  seedIfEmpty();
  requireAuth();
  setActiveNav();
  hydrateUser();
  wireCommon();
}