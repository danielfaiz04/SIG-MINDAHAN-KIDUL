// ===== Global Variables =====
const API_BASE_URL = '/SIG%20Mindahan%20Kidul/backend/api';
let currentTheme = 'light';
let currentEditId = null;

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initTabs();
    initModals();
    loadAllData();
});

// ===== Theme Management =====
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    currentTheme = savedTheme;
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon();

    const themeToggle = document.getElementById('themeToggle');
    themeToggle.addEventListener('click', toggleTheme);
}

function toggleTheme() {
    currentTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
    updateThemeIcon();
}

function updateThemeIcon() {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.setAttribute('data-feather', currentTheme === 'light' ? 'moon' : 'sun');
        feather.replace();
    }
}

// ===== Tab Management =====
function initTabs() {
    const navItems = document.querySelectorAll('.nav-item');
    const tabPanes = document.querySelectorAll('.tab-pane');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');

            // Update active nav item
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Update active tab pane
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(`${tabId}-tab`).classList.add('active');

            feather.replace();
        });
    });
}

// ===== Modal Management =====
function initModals() {
    // Facility Modal
    const facilityModal = document.getElementById('facilityModal');
    const addFacilityBtn = document.getElementById('addFacilityBtn');
    const closeFacilityModal = document.getElementById('closeFacilityModal');
    const cancelFacility = document.getElementById('cancelFacility');
    const facilityForm = document.getElementById('facilityForm');

    addFacilityBtn.addEventListener('click', () => {
        openFacilityModal();
    });

    closeFacilityModal.addEventListener('click', () => {
        closeFacilityModalFunc();
    });

    cancelFacility.addEventListener('click', () => {
        closeFacilityModalFunc();
    });

    facilityModal.addEventListener('click', (e) => {
        if (e.target === facilityModal) {
            closeFacilityModalFunc();
        }
    });

    facilityForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveFacility();
    });
}

function openFacilityModal(facility = null) {
    const modal = document.getElementById('facilityModal');
    const title = document.getElementById('facilityModalTitle');

    if (facility) {
        // Edit mode
        title.textContent = 'Edit Fasilitas';
        document.getElementById('facilityId').value = facility.id;
        document.getElementById('facilityName').value = facility.name;
        document.getElementById('facilityCategory').value = facility.category;
        document.getElementById('facilityDescription').value = facility.description;
        document.getElementById('facilityLat').value = facility.latitude;
        document.getElementById('facilityLng').value = facility.longitude;
        document.getElementById('facilityIcon').value = facility.icon;
        currentEditId = facility.id;
    } else {
        // Add mode
        title.textContent = 'Tambah Fasilitas';
        document.getElementById('facilityForm').reset();
        document.getElementById('facilityId').value = '';
        currentEditId = null;
    }

    modal.classList.add('show');
    feather.replace();
}

function closeFacilityModalFunc() {
    const modal = document.getElementById('facilityModal');
    modal.classList.remove('show');
    document.getElementById('facilityForm').reset();
    currentEditId = null;
}

// ===== Notifications =====
function showNotification(message, isError = false) {
    const notification = document.getElementById('notification');
    const messageEl = notification.querySelector('.notif-message');
    const iconEl = notification.querySelector('.notif-icon');

    messageEl.textContent = message;

    if (isError) {
        notification.classList.add('error');
        iconEl.setAttribute('data-feather', 'x-circle');
    } else {
        notification.classList.remove('error');
        iconEl.setAttribute('data-feather', 'check-circle');
    }

    feather.replace();
    notification.classList.add('show');

    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// ===== Load All Data =====
function loadAllData() {
    loadFacilities();
    loadBoundary();
    loadRoads();
    loadLandUse();
}

// ===== FACILITIES CRUD =====
async function loadFacilities() {
    try {
        const response = await fetch(`${API_BASE_URL}/facilities.php`);
        const result = await response.json();

        if (result.success) {
            displayFacilities(result.data);
        } else {
            showNotification('Gagal memuat data fasilitas: ' + result.message, true);
        }
    } catch (error) {
        console.error('Error loading facilities:', error);
        showNotification('Terjadi kesalahan saat memuat data fasilitas', true);
    }
}

function displayFacilities(facilities) {
    const tbody = document.getElementById('facilitiesTableBody');

    if (facilities.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">Tidak ada data fasilitas</td></tr>';
        return;
    }

    tbody.innerHTML = facilities.map(facility => `
        <tr>
            <td>${facility.id}</td>
            <td><strong>${facility.name}</strong></td>
            <td><span style="color: ${getCategoryColor(facility.category)}">${facility.category}</span></td>
            <td>${facility.description}</td>
            <td>${facility.latitude}, ${facility.longitude}</td>
            <td>
                <button class="btn btn-sm btn-primary" onclick="editFacility(${facility.id})">
                    <i data-feather="edit-2"></i>
                    Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteFacility(${facility.id}, '${facility.name}')">
                    <i data-feather="trash-2"></i>
                    Hapus
                </button>
            </td>
        </tr>
    `).join('');

    feather.replace();
}

function getCategoryColor(category) {
    const colors = {
        'Pemerintahan': '#ff6b6b',
        'Pendidikan': '#4ecdc4',
        'Kesehatan': '#ffe66d',
        'Peribadatan': '#a8dadc',
        'Olahraga': '#95e1d3',
        'Ekonomi': '#f38181'
    };
    return colors[category] || '#3ca55c';
}

async function editFacility(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/facilities.php?id=${id}`);
        const result = await response.json();

        if (result.success) {
            openFacilityModal(result.data);
        } else {
            showNotification('Gagal memuat data fasilitas', true);
        }
    } catch (error) {
        console.error('Error loading facility:', error);
        showNotification('Terjadi kesalahan', true);
    }
}

async function saveFacility() {
    const id = document.getElementById('facilityId').value;
    const data = {
        name: document.getElementById('facilityName').value,
        category: document.getElementById('facilityCategory').value,
        description: document.getElementById('facilityDescription').value,
        latitude: parseFloat(document.getElementById('facilityLat').value),
        longitude: parseFloat(document.getElementById('facilityLng').value),
        icon: document.getElementById('facilityIcon').value
    };

    const method = id ? 'PUT' : 'POST';
    if (id) {
        data.id = parseInt(id);
    }

    try {
        const response = await fetch(`${API_BASE_URL}/facilities.php`, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            showNotification(id ? 'Fasilitas berhasil diupdate' : 'Fasilitas berhasil ditambahkan');
            closeFacilityModalFunc();
            loadFacilities();
        } else {
            showNotification('Gagal menyimpan fasilitas: ' + result.message, true);
        }
    } catch (error) {
        console.error('Error saving facility:', error);
        showNotification('Terjadi kesalahan saat menyimpan data', true);
    }
}

async function deleteFacility(id, name) {
    if (!confirm(`Apakah Anda yakin ingin menghapus "${name}"?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/facilities.php?id=${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Fasilitas berhasil dihapus');
            loadFacilities();
        } else {
            showNotification('Gagal menghapus fasilitas: ' + result.message, true);
        }
    } catch (error) {
        console.error('Error deleting facility:', error);
        showNotification('Terjadi kesalahan saat menghapus data', true);
    }
}

// ===== BOUNDARY =====
async function loadBoundary() {
    try {
        const response = await fetch(`${API_BASE_URL}/boundary.php`);
        const result = await response.json();

        if (result.success) {
            displayBoundary(result.data);
        } else {
            showNotification('Gagal memuat data batas desa', true);
        }
    } catch (error) {
        console.error('Error loading boundary:', error);
        showNotification('Terjadi kesalahan saat memuat batas desa', true);
    }
}

function displayBoundary(coordinates) {
    document.getElementById('boundaryPointsCount').textContent = coordinates.length;

    const preview = document.getElementById('boundaryPreview');
    preview.innerHTML = `<pre>${JSON.stringify(coordinates, null, 2)}</pre>`;
}

// ===== ROADS =====
async function loadRoads() {
    try {
        const response = await fetch(`${API_BASE_URL}/roads.php`);
        const result = await response.json();

        if (result.success) {
            displayRoads(result.data);
        } else {
            showNotification('Gagal memuat data jalan', true);
        }
    } catch (error) {
        console.error('Error loading roads:', error);
        showNotification('Terjadi kesalahan saat memuat data jalan', true);
    }
}

function displayRoads(roads) {
    const tbody = document.getElementById('roadsTableBody');

    if (roads.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="loading-cell">Tidak ada data jalan</td></tr>';
        return;
    }

    tbody.innerHTML = roads.map(road => `
        <tr>
            <td>${road.id}</td>
            <td><strong>${road.name}</strong></td>
            <td>${road.coordinates.length} titik</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteRoad(${road.id}, '${road.name}')">
                    <i data-feather="trash-2"></i>
                    Hapus
                </button>
            </td>
        </tr>
    `).join('');

    feather.replace();
}

async function deleteRoad(id, name) {
    if (!confirm(`Apakah Anda yakin ingin menghapus jalan "${name}"?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/roads.php?id=${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Jalan berhasil dihapus');
            loadRoads();
        } else {
            showNotification('Gagal menghapus jalan: ' + result.message, true);
        }
    } catch (error) {
        console.error('Error deleting road:', error);
        showNotification('Terjadi kesalahan', true);
    }
}

// ===== LAND USE =====
async function loadLandUse() {
    try {
        const response = await fetch(`${API_BASE_URL}/landuse.php`);
        const result = await response.json();

        if (result.success) {
            displayLandUse(result.data);
        } else {
            showNotification('Gagal memuat data penggunaan lahan', true);
        }
    } catch (error) {
        console.error('Error loading land use:', error);
        showNotification('Terjadi kesalahan saat memuat data penggunaan lahan', true);
    }
}

function displayLandUse(landUseAreas) {
    const tbody = document.getElementById('landuseTableBody');

    if (landUseAreas.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading-cell">Tidak ada data penggunaan lahan</td></tr>';
        return;
    }

    tbody.innerHTML = landUseAreas.map(area => `
        <tr>
            <td>${area.id}</td>
            <td><strong>${area.name}</strong></td>
            <td>${area.type}</td>
            <td>
                <span style="
                    display: inline-block;
                    width: 30px;
                    height: 20px;
                    background-color: ${area.color};
                    border: 1px solid #ccc;
                    border-radius: 4px;
                    vertical-align: middle;
                "></span>
                ${area.color}
            </td>
            <td>${area.coordinates.length} titik</td>
            <td>
                <button class="btn btn-sm btn-danger" onclick="deleteLandUse(${area.id}, '${area.name}')">
                    <i data-feather="trash-2"></i>
                    Hapus
                </button>
            </td>
        </tr>
    `).join('');

    feather.replace();
}

async function deleteLandUse(id, name) {
    if (!confirm(`Apakah Anda yakin ingin menghapus area "${name}"?`)) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/landuse.php?id=${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();

        if (result.success) {
            showNotification('Area berhasil dihapus');
            loadLandUse();
        } else {
            showNotification('Gagal menghapus area: ' + result.message, true);
        }
    } catch (error) {
        console.error('Error deleting land use:', error);
        showNotification('Terjadi kesalahan', true);
    }
}
