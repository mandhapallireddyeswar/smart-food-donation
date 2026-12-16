const STORAGE_KEY = "shareameal_donations_v1";
let donations = loadDonations();

function loadDonations(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveDonations(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(donations));
  updateStats();
  renderDonations();
}
function showPage(page){
  document.querySelectorAll(".page").forEach(el => el.classList.remove("active"));
  const target = document.getElementById(page);
  if(target) target.classList.add("active");
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("current", a.getAttribute("href") === "#" + page));
  document.getElementById("mainNav").classList.remove("open");
  window.scrollTo({top:0, behavior:"smooth"});
  if(page === "available") renderDonations();
}
function showToast(message){
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function updateStats(){
  document.getElementById("statDonations").textContent = donations.length;
  document.getElementById("statAvailable").textContent = donations.filter(d => d.status === "Available").length;
  document.getElementById("statCompleted").textContent = donations.filter(d => d.status === "Delivered").length;
}
document.getElementById("donationForm").addEventListener("submit", event => {
  event.preventDefault();
  const donation = {
    id: Date.now(),
    type: document.getElementById("foodType").value,
    quantity: document.getElementById("quantity").value.trim(),
    expiry: document.getElementById("expiry").value,
    location: document.getElementById("location").value.trim(),
    pickup: document.getElementById("pickup").value.trim(),
    donor: document.getElementById("donor").value.trim(),
    details: document.getElementById("details").value.trim(),
    status: "Available",
    createdAt: new Date().toISOString()
  };
  donations.unshift(donation);
  saveDonations();
  event.target.reset();
  document.getElementById("donationMessage").textContent = "Your donation has been published successfully!";
  showToast("Donation published successfully.");
  setTimeout(() => showPage("available"), 700);
});
function escapeHTML(value){
  return String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function foodIcon(type){
  if(type.includes("Fruit")) return "🍎";
  if(type.includes("Bakery")) return "🥐";
  if(type.includes("Groceries")) return "🥫";
  if(type.includes("Packaged")) return "📦";
  return "🍲";
}
function renderDonations(){
  const list = document.getElementById("donationList");
  if(!list) return;
  const query = (document.getElementById("searchInput")?.value || "").toLowerCase();
  const status = document.getElementById("statusFilter")?.value || "all";
  const filtered = donations.filter(d => {
    const matchesText = [d.type,d.location,d.donor,d.quantity].join(" ").toLowerCase().includes(query);
    return matchesText && (status === "all" || d.status === status);
  });
  list.innerHTML = filtered.map(d => `
    <article class="donation-card">
      <div class="card-top"><div class="food-emoji">${foodIcon(d.type)}</div><span class="status ${d.status === "Rejected" ? "rejected" : d.status === "Delivered" ? "delivered" : ""}">${escapeHTML(d.status)}</span></div>
      <h3>${escapeHTML(d.type)}</h3>
      <p>🍽️ <b>Quantity:</b> ${escapeHTML(d.quantity)}</p>
      <p>📍 <b>Location:</b> ${escapeHTML(d.location)}</p>
      <p>🕒 <b>Pickup:</b> ${escapeHTML(d.pickup)}</p>
      <p>👤 <b>Donor:</b> ${escapeHTML(d.donor)}</p>
      ${d.details ? `<p>${escapeHTML(d.details)}</p>` : ""}
      <div class="card-meta"><p>⏱️ <b>Prepared / expiry:</b> ${escapeHTML(formatDate(d.expiry))}</p></div>
      <div class="card-actions">${actionButtons(d)}</div>
    </article>`).join("");
  document.getElementById("emptyState").hidden = filtered.length !== 0;
}
function formatDate(value){
  if(!value) return "Not specified";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString([], {dateStyle:"medium",timeStyle:"short"});
}
function actionButtons(d){
  if(d.status === "Available") return `<button class="mini-btn primary" onclick="changeStatus(${d.id},'Accepted')">Accept (NGO)</button><button class="mini-btn danger" onclick="changeStatus(${d.id},'Rejected')">Reject</button>`;
  if(d.status === "Accepted") return `<button class="mini-btn primary" onclick="changeStatus(${d.id},'Pickup confirmed')">Confirm pickup (Volunteer)</button>`;
  if(d.status === "Pickup confirmed") return `<button class="mini-btn primary" onclick="changeStatus(${d.id},'Delivered')">Mark delivered</button>`;
  if(d.status === "Delivered" || d.status === "Rejected") return `<span class="mini-btn">${d.status === "Delivered" ? "✓ Completed" : "Request closed"}</span>`;
  return "";
}
function changeStatus(id, nextStatus){
  const item = donations.find(d => d.id === id);
  if(!item) return;
  item.status = nextStatus;
  saveDonations();
  showToast(`Donation status updated: ${nextStatus}`);
}
document.getElementById("searchInput").addEventListener("input", renderDonations);
document.getElementById("statusFilter").addEventListener("change", renderDonations);
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("mainNav").classList.toggle("open"));
updateStats();
renderDonations();
