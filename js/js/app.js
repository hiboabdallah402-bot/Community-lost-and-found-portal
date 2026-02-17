const API_URL = "http://localhost:3000/items";

// Elements
const itemsList = document.getElementById("itemsList");
const lostCount = document.getElementById("lostCount");
const foundCount = document.getElementById("foundCount");
const totalCount = document.getElementById("totalCount");
const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");

// Edit Modal Elements
const editModal = new bootstrap.Modal(document.getElementById("editModal"));
const editForm = document.getElementById("editForm");
const toastElement = document.getElementById("toastMsg");
const toast = new bootstrap.Toast(toastElement);

// Fetch items from server
async function fetchItems() {
  const res = await fetch(API_URL);
  const items = await res.json();

  const search = searchInput ? searchInput.value.toLowerCase() : "";
  const filter = filterStatus ? filterStatus.value : "";

  let filtered = items.filter(i => i.itemName.toLowerCase().includes(search));
  if(filter) filtered = filtered.filter(i => i.status === filter);

  if(itemsList) displayItems(filtered);
  if(lostCount) updateCounts(items);
}

// Display items as cards
function displayItems(items){
  itemsList.innerHTML = "";
  if(items.length===0){
    itemsList.innerHTML = `<div class="text-center text-muted"><h4>No items found</h4></div>`;
    return;
  }

  items.forEach(item=>{
    const card = document.createElement("div");
    card.className="col-md-4 mb-3";

    let badge = document.createElement("span");
    badge.className = item.status==="Lost" ? "badge bg-danger" : "badge bg-success";
    badge.textContent = item.status;

    card.innerHTML=`
      <div class="card shadow-sm p-3">
        <h5>${item.itemName}</h5>
        <div id="badgeContainer"></div>
        <p><strong>Category:</strong> ${item.category}</p>
        <p><strong>Location:</strong> ${item.location}</p>
        <p><strong>Date:</strong> ${item.date}</p>
        <p><strong>Contact:</strong> ${item.contact}</p>
        <button class="btn btn-warning btn-sm me-1" onclick="openEditModal('${item.id}')">
          <i class="bi bi-pencil"></i> Edit
        </button>
        <button class="btn btn-danger btn-sm" onclick="deleteItem('${item.id}')">
          <i class="bi bi-trash"></i> Delete
        </button>
      </div>
    `;
    card.querySelector("#badgeContainer").appendChild(badge);
    itemsList.appendChild(card);
  });
}

// Update Lost/Found/Total
function updateCounts(items){
  lostCount.textContent = items.filter(i=>i.status==="Lost").length;
  foundCount.textContent = items.filter(i=>i.status==="Found").length;
  totalCount.textContent = items.length;
}

// Delete item
async function deleteItem(id){
  if(!confirm("Delete this item?")) return;
  await fetch(`${API_URL}/${id}`, {method:"DELETE"});
  fetchItems();
  showToast("Item deleted successfully!");
}

// Edit modal functions
async function openEditModal(id){
  const res = await fetch(`${API_URL}/${id}`);
  const item = await res.json();

  editForm.itemId.value = item.id;
  editForm.itemName.value = item.itemName;
  editForm.category.value = item.category;
  editForm.location.value = item.location;
  editForm.status.value = item.status;
  editForm.contact.value = item.contact;
  editForm.date.value = item.date;

  editModal.show();
}

editForm.addEventListener("submit", async e=>{
  e.preventDefault();
  const id = editForm.itemId.value;
  const data = {
    itemName: editForm.itemName.value,
    category: editForm.category.value,
    location: editForm.location.value,
    status: editForm.status.value,
    contact: editForm.contact.value,
    date: editForm.date.value
  };
  await fetch(`${API_URL}/${id}`, {
    method:"PUT",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(data)
  });
  editModal.hide();
  fetchItems();
  showToast("Item updated successfully!");
});

// Toast
function showToast(msg){
  toastElement.querySelector(".toast-body").textContent = msg;
  toast.show();
}

// Event listeners
if(searchInput) searchInput.addEventListener("input", fetchItems);
if(filterStatus) filterStatus.addEventListener("change", fetchItems);
document.addEventListener("DOMContentLoaded", fetchItems);