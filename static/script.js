
let users = [];
let editingUserId = null;

const userList = document.getElementById("userList");
const searchInput = document.getElementById("searchInput");
const filterSelect = document.getElementById("filterSelect");
const sortSelect = document.getElementById("sortSelect");
const modal = document.getElementById("memberModal");
const memberForm = document.getElementById("memberForm");

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}


// Load team members
async function loadUsers() {
    userList.innerHTML = '<p class="loading">Loading team members...</p>';

    try {
        users = await apiRequest("/api/users");
        renderDashboard();
    } catch (error) {
        userList.innerHTML = "";
        showToast(error.message);
    }
}


// Render dashboard
function renderDashboard() {
    updateStats();

    const search = searchInput.value.toLowerCase().trim();
    const filter = filterSelect.value;
    const sort = sortSelect.value;

    let filteredUsers = users.filter(user => {
        const text = `${user.name} ${user.role} ${user.department}`.toLowerCase();

        const matchesSearch = text.includes(search);

        const matchesFilter =
            filter === "all" ||
            (filter === "available" && user.is_available) ||
            (filter === "unavailable" && !user.is_available);

        return matchesSearch && matchesFilter;
    });

    if (sort === "name") {
        filteredUsers.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sort === "name-desc") {
        filteredUsers.sort((a, b) => b.name.localeCompare(a.name));
    } else {
        filteredUsers.sort((a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        );
    }

    document.getElementById("resultCount").textContent =
        `Showing ${filteredUsers.length} of ${users.length} members`;

    userList.innerHTML = "";

    document.getElementById("emptyState").hidden =
        filteredUsers.length !== 0;

    filteredUsers.forEach(user => {
        const initials = user.name
            .split(" ")
            .map(word => word[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

        const status = user.is_available ? "Available" : "Unavailable";
        const updated = new Date(user.updated_at).toLocaleString();

        const card = document.createElement("article");
        card.className = "user-card";

        card.innerHTML = `
            <div class="user-top">
                <div class="user-info">
                    <div class="avatar">${initials}</div>

                    <div class="user-details">
                        <h3>${escapeHTML(user.name)}</h3>
                        <p>${escapeHTML(user.role)}</p>
                        <span class="department">
                            ${escapeHTML(user.department)}
                        </span>
                    </div>
                </div>

                <label class="switch">
                    <input type="checkbox"
                        ${user.is_available ? "checked" : ""}
                        aria-label="Toggle availability for ${escapeHTML(user.name)}">
                    <span class="slider"></span>
                </label>
            </div>

            <div class="availability-row">
                <span class="availability-label ${user.is_available ? "available" : "unavailable"}">
                    ● ${status}
                </span>

                <div class="card-actions">
                    <button class="action-btn" data-action="edit">Edit</button>
                    <button class="action-btn" data-action="delete">Delete</button>
                </div>
            </div>

            <p style="font-size:10px;color:#a0a5b4;margin-top:12px;">
                Last updated: ${updated}
            </p>
        `;

        const toggle = card.querySelector('input[type="checkbox"]');

        toggle.addEventListener("change", () => {
            changeAvailability(user.id, toggle);
        });

        card.querySelector('[data-action="edit"]').addEventListener("click", () => {
            openEditModal(user.id);
        });

        card.querySelector('[data-action="delete"]').addEventListener("click", () => {
            deleteUser(user.id);
        });

        userList.appendChild(card);
    });
}


// Dashboard statistics
function updateStats() {
    const total = users.length;
    const available = users.filter(user => user.is_available).length;
    const unavailable = total - available;

    const rate = total === 0
        ? 0
        : Math.round((available / total) * 100);

    document.getElementById("totalCount").textContent = total;
    document.getElementById("availableCount").textContent = available;
    document.getElementById("unavailableCount").textContent = unavailable;
    document.getElementById("availabilityRate").textContent = rate + "%";
}


// Toggle availability
async function changeAvailability(userId, toggle) {
    const user = users.find(item => item.id === userId);
    const previousValue = user.is_available;

    toggle.disabled = true;
    user.is_available = toggle.checked;
    renderDashboard();

    try {
        await apiRequest(`/api/users/${userId}/availability`, {
            method: "PATCH",
            body: JSON.stringify({
                is_available: toggle.checked
            })
        });

        await loadUsers();
        showToast("Availability updated successfully!");

    } catch (error) {
        user.is_available = previousValue;
        renderDashboard();
        showToast(error.message);
    }
}


// Open add member modal
function openAddModal() {
    editingUserId = null;
    memberForm.reset();

    document.getElementById("modalTitle").textContent = "Add Team Member";
    document.getElementById("saveBtn").textContent = "Add Member";

    modal.classList.add("show");
}


// Open edit member modal
function openEditModal(userId) {
    const user = users.find(item => item.id === userId);

    if (!user) return;

    editingUserId = userId;

    document.getElementById("memberName").value = user.name;
    document.getElementById("memberEmail").value = user.email || "";
    document.getElementById("memberRole").value = user.role;
    document.getElementById("memberDepartment").value = user.department;

    document.getElementById("modalTitle").textContent = "Edit Team Member";
    document.getElementById("saveBtn").textContent = "Save Changes";

    modal.classList.add("show");
}


// Close modal
function closeModal() {
    modal.classList.remove("show");
}


// Add or edit form submission
memberForm.addEventListener("submit", async event => {
    event.preventDefault();

    const member = {
        name: document.getElementById("memberName").value.trim(),
        email: document.getElementById("memberEmail").value.trim(),
        role: document.getElementById("memberRole").value.trim(),
        department: document.getElementById("memberDepartment").value
    };

    const isEditing = Boolean(editingUserId);

    const url = isEditing
        ? `/api/users/${editingUserId}`
        : "/api/users";

    const method = isEditing ? "PUT" : "POST";

    const saveBtn = document.getElementById("saveBtn");
    saveBtn.disabled = true;

    try {
        await apiRequest(url, {
            method,
            body: JSON.stringify(member)
        });

        closeModal();
        memberForm.reset();
        await loadUsers();

        showToast(isEditing
            ? "Member updated successfully!"
            : "New member added successfully!");

    } catch (error) {
        showToast(error.message);
    } finally {
        saveBtn.disabled = false;
    }
});


// Delete member
async function deleteUser(userId) {
    const user = users.find(item => item.id === userId);

    if (!user) return;

    if (!confirm(`Are you sure you want to delete ${user.name}?`)) {
        return;
    }

    try {
        await apiRequest(`/api/users/${userId}`, {
            method: "DELETE"
        });

        await loadUsers();
        showToast("Member deleted successfully!");

    } catch (error) {
        showToast(error.message);
    }
}


// Search and filters
searchInput.addEventListener("input", renderDashboard);
filterSelect.addEventListener("change", renderDashboard);
sortSelect.addEventListener("change", renderDashboard);


// Toast notification
function showToast(message) {
    const toast = document.getElementById("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}


// Escape database text before inserting into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}


// Close modal when clicking outside it
modal.addEventListener("click", event => {
    if (event.target === modal) {
        closeModal();
    }
});


// Initial dashboard load
loadUsers();
