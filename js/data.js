// Data Fasilitas Umum Desa Mindahan Kidul
const facilitiesData = [
    {
        id: 1,
        name: "Kantor Desa Mindahan Kidul",
        category: "Pemerintahan",
        description: "Kantor pemerintahan desa untuk pelayanan administrasi",
        lat: -6.646415,
        lng: 110.751326,
        icon: "briefcase"
    },
    {
        id: 2,
        name: "SDN Mindahan Kidul 01",
        category: "Pendidikan",
        description: "Sekolah Dasar Negeri",
        lat: -6.649115,
        lng: 110.754026,
        icon: "book"
    },
    {
        id: 3,
        name: "SDN Mindahan Kidul 02",
        category: "Pendidikan",
        description: "Sekolah Dasar Negeri",
        lat: -6.644715,
        lng: 110.749326,
        icon: "book"
    },
    {
        id: 4,
        name: "Masjid Al-Ikhlas",
        category: "Peribadatan",
        description: "Masjid untuk ibadah umat Islam",
        lat: -6.647115,
        lng: 110.752526,
        icon: "home"
    },
    {
        id: 5,
        name: "Masjid Nurul Huda",
        category: "Peribadatan",
        description: "Masjid untuk ibadah umat Islam",
        lat: -6.650415,
        lng: 110.754626,
        icon: "home"
    },
    {
        id: 6,
        name: "Musholla At-Taqwa",
        category: "Peribadatan",
        description: "Musholla untuk ibadah umat Islam",
        lat: -6.645415,
        lng: 110.748426,
        icon: "home"
    },
    {
        id: 7,
        name: "Puskesmas Pembantu",
        category: "Kesehatan",
        description: "Fasilitas kesehatan masyarakat",
        lat: -6.647415,
        lng: 110.751826,
        icon: "activity"
    },
    {
        id: 8,
        name: "Posyandu Melati",
        category: "Kesehatan",
        description: "Pos pelayanan kesehatan terpadu",
        lat: -6.648715,
        lng: 110.753726,
        icon: "heart"
    },
    {
        id: 9,
        name: "Posyandu Mawar",
        category: "Kesehatan",
        description: "Pos pelayanan kesehatan terpadu",
        lat: -6.645715,
        lng: 110.749026,
        icon: "heart"
    },
    {
        id: 10,
        name: "Balai Desa",
        category: "Pemerintahan",
        description: "Balai pertemuan warga desa",
        lat: -6.646715,
        lng: 110.750826,
        icon: "users"
    },
    {
        id: 11,
        name: "Lapangan Desa",
        category: "Olahraga",
        description: "Lapangan olahraga dan kegiatan masyarakat",
        lat: -6.648115,
        lng: 110.753326,
        icon: "flag"
    },
    {
        id: 12,
        name: "Pasar Desa",
        category: "Ekonomi",
        description: "Pasar tradisional desa",
        lat: -6.647715,
        lng: 110.752826,
        icon: "shopping-cart"
    }
];

// Data Batas Desa (Polygon)
const villageBoundary = [
    [-6.6429, 110.7470],
    [-6.6429, 110.7570],
    [-6.6529, 110.7570],
    [-6.6529, 110.7470],
    [-6.6429, 110.7470]
];

// Data Jalan Utama (Polylines)
const roadsData = [
    {
        name: "Jalan Utama Desa",
        coordinates: [
            [-6.6439, 110.7520],
            [-6.6464, 110.7520],
            [-6.6489, 110.7520],
            [-6.6514, 110.7520]
        ]
    },
    {
        name: "Jalan Timur-Barat",
        coordinates: [
            [-6.6479, 110.7475],
            [-6.6479, 110.7500],
            [-6.6479, 110.7525],
            [-6.6479, 110.7550],
            [-6.6479, 110.7565]
        ]
    },
    {
        name: "Jalan Selatan",
        coordinates: [
            [-6.6499, 110.7485],
            [-6.6499, 110.7510],
            [-6.6499, 110.7535],
            [-6.6499, 110.7555]
        ]
    }
];

// Data Penggunaan Lahan (Polygons)
const landUseData = [
    {
        name: "Area Pemukiman Utara",
        type: "Pemukiman",
        color: "#ff9999",
        coordinates: [
            [-6.6439, 110.7475],
            [-6.6439, 110.7535],
            [-6.6469, 110.7535],
            [-6.6469, 110.7475],
            [-6.6439, 110.7475]
        ]
    },
    {
        name: "Area Pertanian Barat",
        type: "Pertanian",
        color: "#90ee90",
        coordinates: [
            [-6.6474, 110.7470],
            [-6.6474, 110.7505],
            [-6.6509, 110.7505],
            [-6.6509, 110.7470],
            [-6.6474, 110.7470]
        ]
    },
    {
        name: "Area Pemukiman Tengah",
        type: "Pemukiman",
        color: "#ff9999",
        coordinates: [
            [-6.6474, 110.7510],
            [-6.6474, 110.7550],
            [-6.6504, 110.7550],
            [-6.6504, 110.7510],
            [-6.6474, 110.7510]
        ]
    },
    {
        name: "Area Pertanian Timur",
        type: "Pertanian",
        color: "#90ee90",
        coordinates: [
            [-6.6474, 110.7555],
            [-6.6474, 110.7570],
            [-6.6509, 110.7570],
            [-6.6509, 110.7555],
            [-6.6474, 110.7555]
        ]
    },
    {
        name: "Area Pemukiman Selatan",
        type: "Pemukiman",
        color: "#ff9999",
        coordinates: [
            [-6.6509, 110.7510],
            [-6.6509, 110.7550],
            [-6.6524, 110.7550],
            [-6.6524, 110.7510],
            [-6.6509, 110.7510]
        ]
    }
];

// Kategori warna untuk marker
const categoryColors = {
    "Pemerintahan": "#ff6b6b",
    "Pendidikan": "#4ecdc4",
    "Kesehatan": "#ffe66d",
    "Peribadatan": "#a8dadc",
    "Olahraga": "#95e1d3",
    "Ekonomi": "#f38181"
};

// Center koordinat Desa Mindahan Kidul
const villageCenter = {
    lat: -6.647915298872174,
    lng: 110.75202566166173,
    zoom: 14
};
