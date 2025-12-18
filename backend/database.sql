-- ===================================================
-- Database: SIG Mindahan Kidul
-- Description: Database schema untuk Sistem Informasi Geografis Desa Mindahan Kidul
-- ===================================================

-- Create Database
DROP DATABASE IF EXISTS sig_mindahan_kidul;
CREATE DATABASE sig_mindahan_kidul CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sig_mindahan_kidul;

-- ===================================================
-- Table: facilities
-- Description: Menyimpan data fasilitas umum desa
-- ===================================================
CREATE TABLE facilities (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    description TEXT,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    icon VARCHAR(50) DEFAULT 'map-pin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_coordinates (latitude, longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- Table: village_boundary
-- Description: Menyimpan koordinat batas desa (polygon)
-- ===================================================
CREATE TABLE village_boundary (
    id INT AUTO_INCREMENT PRIMARY KEY,
    point_order INT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order (point_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- Table: roads
-- Description: Menyimpan data jalan dengan koordinatnya
-- ===================================================
CREATE TABLE roads (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    road_group INT NOT NULL,
    point_order INT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_road_group (road_group),
    INDEX idx_point_order (point_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- Table: land_use
-- Description: Menyimpan data penggunaan lahan (polygons)
-- ===================================================
CREATE TABLE land_use (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL,
    color VARCHAR(7) NOT NULL,
    area_group INT NOT NULL,
    point_order INT NOT NULL,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_area_group (area_group),
    INDEX idx_type (type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ===================================================
-- INSERT DATA: Facilities
-- ===================================================
INSERT INTO facilities (id, name, category, description, latitude, longitude, icon) VALUES
(1, 'Kantor Desa Mindahan Kidul', 'Pemerintahan', 'Kantor pemerintahan desa untuk pelayanan administrasi', -6.646415, 110.751326, 'briefcase'),
(2, 'SDN Mindahan Kidul 01', 'Pendidikan', 'Sekolah Dasar Negeri', -6.649115, 110.754026, 'book'),
(3, 'SDN Mindahan Kidul 02', 'Pendidikan', 'Sekolah Dasar Negeri', -6.644715, 110.749326, 'book'),
(4, 'Masjid Al-Ikhlas', 'Peribadatan', 'Masjid untuk ibadah umat Islam', -6.647115, 110.752526, 'home'),
(5, 'Masjid Nurul Huda', 'Peribadatan', 'Masjid untuk ibadah umat Islam', -6.650415, 110.754626, 'home'),
(6, 'Musholla At-Taqwa', 'Peribadatan', 'Musholla untuk ibadah umat Islam', -6.645415, 110.748426, 'home'),
(7, 'Puskesmas Pembantu', 'Kesehatan', 'Fasilitas kesehatan masyarakat', -6.647415, 110.751826, 'activity'),
(8, 'Posyandu Melati', 'Kesehatan', 'Pos pelayanan kesehatan terpadu', -6.648715, 110.753726, 'heart'),
(9, 'Posyandu Mawar', 'Kesehatan', 'Pos pelayanan kesehatan terpadu', -6.645715, 110.749026, 'heart'),
(10, 'Balai Desa', 'Pemerintahan', 'Balai pertemuan warga desa', -6.646715, 110.750826, 'users'),
(11, 'Lapangan Desa', 'Olahraga', 'Lapangan olahraga dan kegiatan masyarakat', -6.648115, 110.753326, 'flag'),
(12, 'Pasar Desa', 'Ekonomi', 'Pasar tradisional desa', -6.647715, 110.752826, 'shopping-cart');

-- ===================================================
-- INSERT DATA: Village Boundary (Updated from Google Maps)
-- ===================================================
INSERT INTO village_boundary (point_order, latitude, longitude) VALUES
(1, -6.6429, 110.7470),
(2, -6.6429, 110.7570),
(3, -6.6529, 110.7570),
(4, -6.6529, 110.7470),
(5, -6.6429, 110.7470);

-- ===================================================
-- INSERT DATA: Roads
-- ===================================================
-- Jalan Utama Desa (road_group = 1)
INSERT INTO roads (name, road_group, point_order, latitude, longitude) VALUES
('Jalan Utama Desa', 1, 1, -6.6439, 110.7520),
('Jalan Utama Desa', 1, 2, -6.6464, 110.7520),
('Jalan Utama Desa', 1, 3, -6.6489, 110.7520),
('Jalan Utama Desa', 1, 4, -6.6514, 110.7520);

-- Jalan Timur-Barat (road_group = 2)
INSERT INTO roads (name, road_group, point_order, latitude, longitude) VALUES
('Jalan Timur-Barat', 2, 1, -6.6479, 110.7475),
('Jalan Timur-Barat', 2, 2, -6.6479, 110.7500),
('Jalan Timur-Barat', 2, 3, -6.6479, 110.7525),
('Jalan Timur-Barat', 2, 4, -6.6479, 110.7550),
('Jalan Timur-Barat', 2, 5, -6.6479, 110.7565);

-- Jalan Selatan (road_group = 3)
INSERT INTO roads (name, road_group, point_order, latitude, longitude) VALUES
('Jalan Selatan', 3, 1, -6.6499, 110.7485),
('Jalan Selatan', 3, 2, -6.6499, 110.7510),
('Jalan Selatan', 3, 3, -6.6499, 110.7535),
('Jalan Selatan', 3, 4, -6.6499, 110.7555);

-- ===================================================
-- INSERT DATA: Land Use
-- ===================================================
-- Area Pemukiman Utara (area_group = 1)
INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES
('Area Pemukiman Utara', 'Pemukiman', '#ff9999', 1, 1, -6.6439, 110.7475),
('Area Pemukiman Utara', 'Pemukiman', '#ff9999', 1, 2, -6.6439, 110.7535),
('Area Pemukiman Utara', 'Pemukiman', '#ff9999', 1, 3, -6.6469, 110.7535),
('Area Pemukiman Utara', 'Pemukiman', '#ff9999', 1, 4, -6.6469, 110.7475),
('Area Pemukiman Utara', 'Pemukiman', '#ff9999', 1, 5, -6.6439, 110.7475);

-- Area Pertanian Barat (area_group = 2)
INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES
('Area Pertanian Barat', 'Pertanian', '#90ee90', 2, 1, -6.6474, 110.7470),
('Area Pertanian Barat', 'Pertanian', '#90ee90', 2, 2, -6.6474, 110.7505),
('Area Pertanian Barat', 'Pertanian', '#90ee90', 2, 3, -6.6509, 110.7505),
('Area Pertanian Barat', 'Pertanian', '#90ee90', 2, 4, -6.6509, 110.7470),
('Area Pertanian Barat', 'Pertanian', '#90ee90', 2, 5, -6.6474, 110.7470);

-- Area Pemukiman Tengah (area_group = 3)
INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES
('Area Pemukiman Tengah', 'Pemukiman', '#ff9999', 3, 1, -6.6474, 110.7510),
('Area Pemukiman Tengah', 'Pemukiman', '#ff9999', 3, 2, -6.6474, 110.7550),
('Area Pemukiman Tengah', 'Pemukiman', '#ff9999', 3, 3, -6.6504, 110.7550),
('Area Pemukiman Tengah', 'Pemukiman', '#ff9999', 3, 4, -6.6504, 110.7510),
('Area Pemukiman Tengah', 'Pemukiman', '#ff9999', 3, 5, -6.6474, 110.7510);

-- Area Pertanian Timur (area_group = 4)
INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES
('Area Pertanian Timur', 'Pertanian', '#90ee90', 4, 1, -6.6474, 110.7555),
('Area Pertanian Timur', 'Pertanian', '#90ee90', 4, 2, -6.6474, 110.7570),
('Area Pertanian Timur', 'Pertanian', '#90ee90', 4, 3, -6.6509, 110.7570),
('Area Pertanian Timur', 'Pertanian', '#90ee90', 4, 4, -6.6509, 110.7555),
('Area Pertanian Timur', 'Pertanian', '#90ee90', 4, 5, -6.6474, 110.7555);

-- Area Pemukiman Selatan (area_group = 5)
INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES
('Area Pemukiman Selatan', 'Pemukiman', '#ff9999', 5, 1, -6.6509, 110.7510),
('Area Pemukiman Selatan', 'Pemukiman', '#ff9999', 5, 2, -6.6509, 110.7550),
('Area Pemukiman Selatan', 'Pemukiman', '#ff9999', 5, 3, -6.6524, 110.7550),
('Area Pemukiman Selatan', 'Pemukiman', '#ff9999', 5, 4, -6.6524, 110.7510),
('Area Pemukiman Selatan', 'Pemukiman', '#ff9999', 5, 5, -6.6509, 110.7510);

-- ===================================================
-- Success Message
-- ===================================================
SELECT 'Database sig_mindahan_kidul berhasil dibuat!' AS message;
SELECT COUNT(*) AS total_facilities FROM facilities;
SELECT COUNT(*) AS total_boundary_points FROM village_boundary;
SELECT COUNT(DISTINCT road_group) AS total_roads FROM roads;
SELECT COUNT(DISTINCT area_group) AS total_land_use_areas FROM land_use;
facilitiesfacilitiesfacilities