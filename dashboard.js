initAppPage();

const patients = loadPatients();
const appts = loadAppointments();

const kpiPatients = document.getElementById("kpiPatients");
const kpiToday = document.getElementById("kpiToday");

kpiPatients.textContent = patients.length;

const todayStr = new Date().toISOString().slice(0,10);
const todayAppts = appts.filter(a => a.date === todayStr);
kpiToday.textContent = todayAppts.length;

function statusBadge(status){
  const s = (status || "").toLowerCase();
  if(s.includes("progress")) return `<span class="badge warn">In Progress</span>`;
  if(s.includes("done") || s.includes("completed")) return `<span class="badge ok">Completed</span>`;
  if(s.includes("cancel")) return `<span class="badge danger">Cancelled</span>`;
  return `<span class="badge">Scheduled</span>`;
}

function renderTodayTable(){
  const tbody = document.getElementById("todayTable");
  tbody.innerHTML = "";

  const list = [...todayAppts].sort((a,b)=> (a.time || "").localeCompare(b.time || ""));
  if(list.length === 0){
    tbody.innerHTML = `<tr><td colspan="4" class="small">No appointments today.</td></tr>`;
    return;
  }

  list.forEach(a=>{
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.time || "-"}</td>
      <td>${a.patientName || "-"}</td>
      <td>${a.doctor || "-"}</td>
      <td>${statusBadge(a.status)}</td>
    `;
    tbody.appendChild(tr);
  });
}

renderTodayTable();

/* Chart (demo) */
function buildChart(){
  const ctx = document.getElementById("apptsChart");
  if(!ctx || !window.Chart) return;

  // last 7 days labels
  const labels = [];
  const values = [];
  const now = new Date();
  for(let i=6;i>=0;i--){
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const label = d.toLocaleDateString(undefined, { weekday: "short" });
    labels.push(label);

    // demo values based on existing appointments + a light randomization
    const dStr = d.toISOString().slice(0,10);
    const base = appts.filter(a => a.date === dStr).length;
    values.push(base + Math.floor(Math.random()*3));
  }

  new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [{
        label: "Appointments",
        data: values,
        tension: 0.35,
        fill: true
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: { beginAtZero: true, ticks: { precision: 0 } }
      }
    }
  });
}

buildChart();

/* Quick Search -> redirect */
const globalSearch = document.getElementById("globalSearch");
globalSearch.addEventListener("keydown", (e)=>{
  if(e.key === "Enter"){
    const q = globalSearch.value.trim();
    if(!q){ showToast("Type something to search."); return; }
    // For simplicity: go patients page with query hash
    window.location.href = `patients.html#q=${encodeURIComponent(q)}`;
  }
});