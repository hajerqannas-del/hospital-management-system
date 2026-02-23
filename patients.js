initAppPage();

const tbody = document.getElementById("patientsTbody");
const countEl = document.getElementById("patientsCount");
const searchEl = document.getElementById("patientSearch");

const modal = document.getElementById("patientModal");
const modalTitle = document.getElementById("patientModalTitle");
const addBtn = document.getElementById("addPatientBtn");
const closeBtn = document.getElementById("closePatientModal");
const cancelBtn = document.getElementById("cancelPatient");
const form = document.getElementById("patientForm");

let patients = loadPatients();
let currentFilter = "";

/* Hash query from dashboard quick search */
(function hydrateHashQuery(){
  const hash = window.location.hash || "";
  const m = hash.match(/q=([^&]+)/);
  if(m){
    const q = decodeURIComponent(m[1]);
    searchEl.value = q;
    currentFilter = q.trim().toLowerCase();
  }
})();

function openPatientModal(mode="add", patient=null){
  form.reset();
  form.id.value = "";

  if(mode === "add"){
    modalTitle.textContent = "Add Patient";
  }else{
    modalTitle.textContent = "Edit Patient";
    form.id.value = patient.id;
    form.fullName.value = patient.fullName;
    form.gender.value = patient.gender;
    form.dob.value = patient.dob;
    form.phone.value = patient.phone;
    form.blood.value = patient.blood;
    form.city.value = patient.city;
    form.notes.value = patient.notes || "";
  }
  modal.classList.add("show");
}

function closePatientModal(){
  modal.classList.remove("show");
}

function render(){
  const q = currentFilter;
  const list = patients.filter(p => {
    if(!q) return true;
    const hay = `${p.id} ${p.fullName} ${p.gender} ${p.dob} ${p.phone} ${p.blood} ${p.city} ${p.notes || ""}`.toLowerCase();
    return hay.includes(q);
  });

  countEl.textContent = `${list.length} record(s)`;

  tbody.innerHTML = "";
  if(list.length === 0){
    tbody.innerHTML = `<tr><td colspan="8" class="small">No patients found.</td></tr>`;
    return;
  }

  list.forEach(p => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${p.id}</td>
      <td><b>${escapeHtml(p.fullName)}</b></td>
      <td>${p.gender}</td>
      <td>${p.dob}</td>
      <td>${escapeHtml(p.phone)}</td>
      <td>${p.blood}</td>
      <td>${escapeHtml(p.city)}</td>
      <td>
        <button class="btn icon" data-action="edit" data-id="${p.id}" title="Edit" aria-label="Edit">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M12 20h9" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round"/>
            <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" stroke="rgba(255,255,255,0.85)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="btn icon danger" data-action="delete" data-id="${p.id}" title="Delete" aria-label="Delete">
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

addBtn.addEventListener("click", ()=> openPatientModal("add"));
closeBtn.addEventListener("click", closePatientModal);
cancelBtn.addEventListener("click", closePatientModal);

searchEl.addEventListener("input", ()=>{
  currentFilter = searchEl.value.trim().toLowerCase();
  render();
});

tbody.addEventListener("click", (e)=>{
  const btn = e.target.closest("button[data-action]");
  if(!btn) return;
  const id = btn.getAttribute("data-id");
  const action = btn.getAttribute("data-action");
  const patient = patients.find(p=>p.id===id);
  if(!patient) return;

  if(action === "edit"){
    openPatientModal("edit", patient);
  }else if(action === "delete"){
    const ok = confirm(`Delete patient "${patient.fullName}"?`);
    if(!ok) return;
    patients = patients.filter(p=>p.id!==id);
    savePatients(patients);
    showToast("Patient deleted.");
    render();
  }
});

form.addEventListener("submit", (e)=>{
  e.preventDefault();

  const data = {
    id: form.id.value || genId("P"),
    fullName: form.fullName.value.trim(),
    gender: form.gender.value,
    dob: form.dob.value,
    phone: form.phone.value.trim(),
    blood: form.blood.value,
    city: form.city.value.trim(),
    notes: form.notes.value.trim()
  };

  // Basic validation
  if(!data.fullName || !data.gender || !data.dob || !data.phone || !data.blood || !data.city){
    showToast("Please fill all required fields.");
    return;
  }

  const existsIndex = patients.findIndex(p=>p.id === data.id);
  if(existsIndex >= 0){
    patients[existsIndex] = data;
    showToast("Patient updated.");
  }else{
    patients.unshift(data);
    showToast("Patient added.");
  }

  savePatients(patients);
  closePatientModal();
  render();
});

render();