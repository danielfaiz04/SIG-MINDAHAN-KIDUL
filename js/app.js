// ===== Global Variables =====
const API_BASE_URL = '/SIG%20Mindahan%20Kidul/backend/api';
let map;
let markers = [];
let boundaryLayer;
let facilitiesLayerGroup;
let roadsLayerGroup;
let landUseLayerGroup;
let userLocationMarker;
let currentTheme = 'light';

// Data from API (will be populated on load)
let facilitiesDataAPI = [];
let villageBoundaryAPI = [];
let roadsDataAPI = [];
let landUseDataAPI = [];

// Table data
let tableData = [];
let sortDirection = 'asc';
let sortColumn = 'name';

// ===== Initialize App =====
document.addEventListener('DOMContentLoaded', async function () {
    initTheme();
    await loadDataFromAPI();
    initMap();
    initNavigation();
    initLayerToggles();
    initDataTable();
    initExportButtons();
    updateStats();
    feather.replace();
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

// ===== Load Data from API =====
async function loadDataFromAPI() {
    try {
        // Load all data concurrently
        const [facilitiesRes, boundaryRes, roadsRes, landuseRes] = await Promise.all([
            fetch(`${API_BASE_URL}/facilities.php`).catch(() => ({ ok: false })),
            fetch(`${API_BASE_URL}/boundary.php`).catch(() => ({ ok: false })),
            fetch(`${API_BASE_URL}/roads.php`).catch(() => ({ ok: false })),
            fetch(`${API_BASE_URL}/landuse.php`).catch(() => ({ ok: false }))
        ]);

        // Process Facilities
        if (facilitiesRes.ok) {
            const facilitiesResult = await facilitiesRes.json();
            if (facilitiesResult.success) {
                facilitiesDataAPI = facilitiesResult.data.map(f => ({
                    id: f.id,
                    name: f.name,
                    category: f.category,
                    description: f.description,
                    lat: parseFloat(f.latitude),
                    lng: parseFloat(f.longitude),
                    icon: f.icon
                }));
            }
        }

        // Use API data or fallback to static data
        if (facilitiesDataAPI.length > 0) {
            tableData = [...facilitiesDataAPI];
        } else {
            console.warn('Using fallback facilities data');
            facilitiesDataAPI = [...facilitiesData];
            tableData = [...facilitiesData];
        }

        // Process Boundary
        if (boundaryRes.ok) {
            const boundaryResult = await boundaryRes.json();
            if (boundaryResult.success && boundaryResult.data.length > 0) {
                villageBoundaryAPI = boundaryResult.data;
            }
        }
        if (villageBoundaryAPI.length === 0) {
            console.warn('Using fallback boundary data');
            villageBoundaryAPI = villageBoundary;
        }

        // Process Roads
        if (roadsRes.ok) {
            const roadsResult = await roadsRes.json();
            if (roadsResult.success && roadsResult.data.length > 0) {
                roadsDataAPI = roadsResult.data.map(road => ({
                    name: road.name,
                    coordinates: road.coordinates
                }));
            }
        }
        if (roadsDataAPI.length === 0) {
            console.warn('Using fallback roads data');
            roadsDataAPI = roadsData;
        }

        // Process Land Use
        if (landuseRes.ok) {
            const landuseResult = await landuseRes.json();
            if (landuseResult.success && landuseResult.data.length > 0) {
                landUseDataAPI = landuseResult.data.map(area => ({
                    name: area.name,
                    type: area.type,
                    color: area.color,
                    coordinates: area.coordinates
                }));
            }
        }
        if (landUseDataAPI.length === 0) {
            console.warn('Using fallback land use data');
            landUseDataAPI = landUseData;
        }

        console.log('Data loaded successfully from API');
    } catch (error) {
        console.error('Error loading data from API:', error);
        // Use fallback static data
        facilitiesDataAPI = [...facilitiesData];
        villageBoundaryAPI = villageBoundary;
        roadsDataAPI = roadsData;
        landUseDataAPI = landUseData;
        tableData = [...facilitiesData];
    }
}

// ===== Map Initialization =====
function initMap() {
    // Create map
    map = L.map('map').setView([villageCenter.lat, villageCenter.lng], villageCenter.zoom);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);

    // Initialize layer groups
    facilitiesLayerGroup = L.layerGroup().addTo(map);
    roadsLayerGroup = L.layerGroup().addTo(map);
    landUseLayerGroup = L.layerGroup().addTo(map);

    // Add layers
    addVillageBoundary();
    addFacilitiesMarkers();
    addRoads();
    addLandUse();

    // Add controls
    document.getElementById('myLocationBtn').addEventListener('click', getUserLocation);
    document.getElementById('resetViewBtn').addEventListener('click', resetMapView);
}

// ===== Village Boundary =====
function addVillageBoundary() {
    const boundaryData = villageBoundaryAPI.length > 0 ? villageBoundaryAPI : villageBoundary;
    boundaryLayer = L.polygon(boundaryData, {
        color: '#3ca55c',
        fillColor: '#3ca55c',
        fillOpacity: 0.1,
        weight: 3
    }).addTo(map);

    boundaryLayer.bindPopup('<strong>Batas Desa Mindahan Kidul</strong>');
}

// ===== Facilities Markers =====
function addFacilitiesMarkers() {
    facilitiesLayerGroup.clearLayers();
    markers = [];

    const dataToUse = facilitiesDataAPI.length > 0 ? facilitiesDataAPI : facilitiesData;
    dataToUse.forEach(facility => {
        const color = categoryColors[facility.category] || '#3ca55c';

        // Create custom icon
        const iconHtml = `
            <div style="
                background-color: ${color};
                width: 32px;
                height: 32px;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                border: 3px solid white;
                box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                display: flex;
                align-items: center;
                justify-content: center;
            ">
                <i data-feather="${facility.icon}" style="
                    width: 16px;
                    height: 16px;
                    color: white;
                    transform: rotate(45deg);
                "></i>
            </div>
        `;

        const customIcon = L.divIcon({
            html: iconHtml,
            className: 'custom-marker',
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
        });

        const marker = L.marker([facility.lat, facility.lng], { icon: customIcon })
            .bindPopup(`
                <div style="min-width: 200px;">
                    <h4 style="margin: 0 0 8px 0; color: ${color};">${facility.name}</h4>
                    <p style="margin: 0 0 4px 0;"><strong>Kategori:</strong> ${facility.category}</p>
                    <p style="margin: 0;">${facility.description}</p>
                </div>
            `);

        marker.addTo(facilitiesLayerGroup);
        markers.push(marker);
    });

    // Replace feather icons in markers
    setTimeout(() => feather.replace(), 100);
}

// ===== Roads =====
function addRoads() {
    roadsLayerGroup.clearLayers();

    const dataToUse = roadsDataAPI.length > 0 ? roadsDataAPI : roadsData;
    dataToUse.forEach(road => {
        const polyline = L.polyline(road.coordinates, {
            color: '#666',
            weight: 4,
            opacity: 0.7
        }).addTo(roadsLayerGroup);

        polyline.bindPopup(`<strong>${road.name}</strong>`);
    });
}

// ===== Land Use =====
function addLandUse() {
    landUseLayerGroup.clearLayers();

    const dataToUse = landUseDataAPI.length > 0 ? landUseDataAPI : landUseData;
    dataToUse.forEach(land => {
        const polygon = L.polygon(land.coordinates, {
            color: land.color,
            fillColor: land.color,
            fillOpacity: 0.3,
            weight: 2
        }).addTo(landUseLayerGroup);

        polygon.bindPopup(`
            <strong>${land.name}</strong><br>
            Jenis: ${land.type}
        `);
    });
}

// ===== Layer Toggles =====
function initLayerToggles() {
    document.getElementById('toggleBoundary').addEventListener('change', function (e) {
        if (e.target.checked) {
            map.addLayer(boundaryLayer);
        } else {
            map.removeLayer(boundaryLayer);
        }
    });

    document.getElementById('toggleFacilities').addEventListener('change', function (e) {
        if (e.target.checked) {
            map.addLayer(facilitiesLayerGroup);
        } else {
            map.removeLayer(facilitiesLayerGroup);
        }
    });

    document.getElementById('toggleRoads').addEventListener('change', function (e) {
        if (e.target.checked) {
            map.addLayer(roadsLayerGroup);
        } else {
            map.removeLayer(roadsLayerGroup);
        }
    });

    document.getElementById('toggleLandUse').addEventListener('change', function (e) {
        if (e.target.checked) {
            map.addLayer(landUseLayerGroup);
        } else {
            map.removeLayer(landUseLayerGroup);
        }
    });
}

// ===== Geolocation =====
function getUserLocation() {
    if (!navigator.geolocation) {
        alert('Geolocation tidak didukung oleh browser Anda');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        position => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;

            // Remove previous user location marker
            if (userLocationMarker) {
                map.removeLayer(userLocationMarker);
            }

            // Add new marker
            userLocationMarker = L.marker([lat, lng], {
                icon: L.divIcon({
                    html: `
                        <div style="
                            background-color: #4285f4;
                            width: 20px;
                            height: 20px;
                            border-radius: 50%;
                            border: 3px solid white;
                            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
                        "></div>
                    `,
                    className: 'user-location-marker',
                    iconSize: [20, 20],
                    iconAnchor: [10, 10]
                })
            }).addTo(map);

            userLocationMarker.bindPopup('<strong>Lokasi Anda</strong>').openPopup();
            map.setView([lat, lng], 16);
        },
        error => {
            alert('Tidak dapat mengakses lokasi Anda. Pastikan Anda memberikan izin lokasi.');
        }
    );
}

function resetMapView() {
    map.setView([villageCenter.lat, villageCenter.lng], villageCenter.zoom);
}

// ===== Navigation =====
function initNavigation() {
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Mobile menu toggle
    navToggle.addEventListener('click', () => {
        navToggle.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Smooth scroll and active link
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetSection = document.querySelector(targetId);

            if (targetSection) {
                // Close mobile menu
                navToggle.classList.remove('active');
                navMenu.classList.remove('active');

                // Scroll to section
                const offsetTop = targetSection.offsetTop - 70;
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });

                // Update active link
                navLinks.forEach(l => l.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });

    // Navbar scroll effect
    window.addEventListener('scroll', () => {
        const navbar = document.getElementById('navbar');
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ===== Data Table =====
function initDataTable() {
    const searchInput = document.getElementById('searchInput');
    const tableHeaders = document.querySelectorAll('.data-table th[data-sort]');

    // Search functionality
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const dataToUse = facilitiesDataAPI.length > 0 ? facilitiesDataAPI : facilitiesData;
        tableData = dataToUse.filter(facility =>
            facility.name.toLowerCase().includes(searchTerm) ||
            facility.category.toLowerCase().includes(searchTerm) ||
            facility.description.toLowerCase().includes(searchTerm)
        );
        renderTable();
    });

    // Sort functionality
    tableHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const column = header.getAttribute('data-sort');

            if (sortColumn === column) {
                sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
            } else {
                sortColumn = column;
                sortDirection = 'asc';
            }

            sortTable(column, sortDirection);
            renderTable();
        });
    });

    renderTable();
}

function sortTable(column, direction) {
    tableData.sort((a, b) => {
        let aVal = a[column];
        let bVal = b[column];

        if (column === 'no') {
            aVal = a.id;
            bVal = b.id;
        }

        if (typeof aVal === 'string') {
            aVal = aVal.toLowerCase();
            bVal = bVal.toLowerCase();
        }

        if (direction === 'asc') {
            return aVal > bVal ? 1 : -1;
        } else {
            return aVal < bVal ? 1 : -1;
        }
    });
}

function renderTable() {
    const tableBody = document.getElementById('tableBody');
    const tableInfo = document.getElementById('tableInfo');

    tableBody.innerHTML = '';

    tableData.forEach((facility, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${index + 1}</td>
            <td><strong>${facility.name}</strong></td>
            <td><span style="
                display: inline-block;
                padding: 4px 12px;
                background-color: ${categoryColors[facility.category]}20;
                color: ${categoryColors[facility.category]};
                border-radius: 12px;
                font-size: 0.875rem;
                font-weight: 500;
            ">${facility.category}</span></td>
            <td>${facility.description}</td>
            <td>
                <button class="btn btn-control" onclick="showOnMap(${facility.id})">
                    <i data-feather="map-pin"></i>
                    <span>Lihat</span>
                </button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    tableInfo.textContent = `Menampilkan ${tableData.length} dari ${facilitiesData.length} data`;
    feather.replace();
}

function showOnMap(facilityId) {
    const facility = facilitiesData.find(f => f.id === facilityId);
    if (facility) {
        // Scroll to map section
        const mapSection = document.getElementById('peta');
        const offsetTop = mapSection.offsetTop - 70;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });

        // Center map on facility
        setTimeout(() => {
            map.setView([facility.lat, facility.lng], 17);

            // Find and open marker popup
            const marker = markers.find(m => {
                const latLng = m.getLatLng();
                return latLng.lat === facility.lat && latLng.lng === facility.lng;
            });

            if (marker) {
                marker.openPopup();
            }
        }, 500);
    }
}

// ===== Export Functions =====
function initExportButtons() {
    document.getElementById('exportCSV').addEventListener('click', exportToCSV);
    document.getElementById('exportGeoJSON').addEventListener('click', exportToGeoJSON);
}

function exportToCSV() {
    const dataToUse = facilitiesDataAPI.length > 0 ? facilitiesDataAPI : facilitiesData;
    const headers = ['No', 'Nama Fasilitas', 'Kategori', 'Deskripsi', 'Latitude', 'Longitude'];
    const rows = dataToUse.map((facility, index) => [
        index + 1,
        facility.name,
        facility.category,
        facility.description,
        facility.lat,
        facility.lng
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
        csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    downloadFile(csvContent, 'data-fasilitas-mindahan-kidul.csv', 'text/csv');
}

function exportToGeoJSON() {
    const dataToUse = facilitiesDataAPI.length > 0 ? facilitiesDataAPI : facilitiesData;
    const geojson = {
        type: 'FeatureCollection',
        features: dataToUse.map(facility => ({
            type: 'Feature',
            geometry: {
                type: 'Point',
                coordinates: [facility.lng, facility.lat]
            },
            properties: {
                id: facility.id,
                name: facility.name,
                category: facility.category,
                description: facility.description
            }
        }))
    };

    const jsonContent = JSON.stringify(geojson, null, 2);
    downloadFile(jsonContent, 'data-fasilitas-mindahan-kidul.geojson', 'application/json');
}

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ===== Update Stats =====
function updateStats() {
    const dataToUse = facilitiesDataAPI.length > 0 ? facilitiesDataAPI : facilitiesData;
    document.getElementById('totalFacilities').textContent = dataToUse.length;
}
