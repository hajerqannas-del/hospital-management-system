initAppPage();

const tbody = document.getElementById("apptsTbody");
const countEl = document.getElementById("apptsCount");
const searchEl = document.getElementById("apptSearch");
const dateFilterEl = document.getElementById("apptDate");

const modal = document.getElementById("apptModal");
const modalTitle = document.getElementById("apptModalTitle");
const addBtn = document.getElementById("addApptBtn");
const closeBtn = document.getElementById("closeApptModal");
const cancelBtn = document.getElementById("cancelAppt");
const form = document.getElementById("apptForm");

let appts = loadAppointments();
let q = "";
let dateFilter = "";

function statusBadge(status){
  const s = (status || "").toLowerCase();
  if(s.includes("progress")) return `<span class="badge warn">In Progress</span>`;
  if(s.includes("completed")) return `<span class="badge ok">Completed</span>`;
  if(s.includes("cancel")) return `<span class="badge danger">Cancelled</span>`;
  return `<span class="badge">Scheduled</span>`;
}

function openApptModal(mode="add", appt=null){
  form.reset();
  form.id.value = "";

  if(mode === "add"){
    modalTitle.textContent = "Add Appointment";
    // default date = today
    const todayStr = new Date().toISOString().slice(0,10);
    form.date.value = todayStr;
  }else{
    modalTitle.textContent = "Edit Appointment";
    form.id.value = appt.id;
    form.patientName.value = appt.patientName;
    form.doctor.value = appt.doctor;
    form.department.value = appt.department;
    form.status.value = appt.status;
    form.date.value = appt.date;
    form.time.value = appt.time;
    form.notes.value = appt.notes || "";
  }

  modal.classList.add("show");
}

function closeApptModal(){
  modal.classList.remove("show");
}

function render(){
  const list = appts.filter(a=>{
    const matchesQ = !q || `${a.id} ${a.patientName} ${a.doctor} ${a.department} ${a.status} ${a.notes||""}`.toLowerCase().includes(q);
    const matchesDate = !dateFilter || a.date === dateFilter;
    return matchesQ && matchesDate;
  }).sort((a,b)=>{
    const d = a.date.localeCompare(b.date);
    if(d !== 0) return d;
    return (a.time||"").localeCompare(b.time||"");
  });

  countEl.textContent = `${list.length} record(s)`;

  tbody.innerHTML = "";
  if(list.length === 0){
    tbody.innerHTML = `<tr><td colspan="8" class="small">No appointments found.</td></tr>`;
    return;
  }

  list.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.id}</td>
      <td>${a.date}</td>
      <td>${a.time || "-"}</td>
      <td><b>${escapeHtml(a.patientName)}</b></td>
      <td>${escapeHtml(a.doctor)}</td>
      <td>${escapeHtml(a.department)}</td>
      <td>${statusBadge(a.status)}</td>
      <td>
        <button class="btn icon" data-action="edit" data-id="${a.id}" title="Edit" aria-label="Edit">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 20h9" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round"/>
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="btn icon danger" data-action="delete" data-id="${a.id}" title="Delete" aria-label="Delete">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M3 6h18" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round"/>
            <path d="M8 6V4h8v2" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round"/>
            <path d="M19 6l-1 14H6L5 6" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round"/>
            <path d="M10 11v6M14 11v6" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(str){
  return String(str ?? "")
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

addBtn.addEventListener("click", ()=> openApptModal("add"));
closeBtn.addEventListener("click", closeApptModal);
cancelBtn.addEventListener("click", closeApptModal);

searchEl.addEventListener("input", ()=>{
  q = searchEl.value.trim().toLowerCase();
  render();
});

dateFilterEl.addEventListener("input", ()=>{
  dateFilter = dateFilterEl.value;
  render();
});

tbody.addEventListener("click", (e)=>{
  const btn = e.target.closest("button[data-action]");
  if(!btn) return;
  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");
  const appt = appts.find(a=>a.id===id);
  if(!appt) return;

  if(action === "edit"){
    openApptModal("edit", appt);
  }else if(action === "delete"){
    const ok = confirm(`Delete appointment for "${appt.patientName}" on ${appt.date} ${appt.time}?`);
    if(!ok) return;
    appts = appts.filter(a=>a.id!==id);
    saveAppointments(appts);
    showToast("Appointment deleted.");
    render();
  }
});

form.addEventListener("submit", (e)=>{
  e.preventDefault();

  const data = {
    id: form.id.value || genId("A"),
    patientName: form.patientName.value.trim(),
    doctor: form.doctor.value.trim(),
    department: form.department.value.trim(),
    status: form.status.value,
    date: form.date.value,
    time: form.time.value,
    notes: form.notes.value.trim()
  };

  if(!data.patientName || !data.doctor || !data.department || !data.status || !data.date || !data.time){
    showToast("Please fill all required fields.");
    return;
  }

  // Optional: prevent doctor time conflicts (basic)
  const conflict = appts.some(a => a.id !== data.id && a.doctor.toLowerCase() === data.doctor.toLowerCase() && a.date === data.date && a.time === data.time && a.status !== "Cancelled");
  if(conflict){
    showToast("Conflict: Doctor already has an appointment at this time.");
    return;
  }

  const idx = appts.findIndex(a=>a.id===data.id);
  if(idx >= 0){
    appts[idx] = data;
    showToast("Appointment updated.");
  }else{
    appts.unshift(data);
    showToast("Appointment added.");
  }

  saveAppointments(appts);
  closeApptModal();
  render();
});

render();

/* Optional: set date filter to today at start for nicer UX */
dateFilterEl.value = "";
dateFilter = "";