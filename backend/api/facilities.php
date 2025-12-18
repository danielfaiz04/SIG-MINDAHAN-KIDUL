<?php
/**
 * Facilities API
 * RESTful API endpoint untuk CRUD fasilitas umum
 */

require_once '../config.php';

// Set CORS headers
setCORSHeaders();

// Get request method
$method = $_SERVER['REQUEST_METHOD'];

// Get database connection
$conn = getDBConnection();

// Route requests
switch ($method) {
    case 'GET':
        handleGet($conn);
        break;
    case 'POST':
        handlePost($conn);
        break;
    case 'PUT':
        handlePut($conn);
        break;
    case 'DELETE':
        handleDelete($conn);
        break;
    default:
        sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * GET - Retrieve facilities
 */
function handleGet($conn) {
    // Check if specific ID is requested
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if ($id) {
        // Get single facility
        $stmt = $conn->prepare("SELECT * FROM facilities WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($result->num_rows > 0) {
            $facility = $result->fetch_assoc();
            // Convert string numbers to actual numbers
            $facility['id'] = intval($facility['id']);
            $facility['latitude'] = floatval($facility['latitude']);
            $facility['longitude'] = floatval($facility['longitude']);
            
            sendResponse(true, $facility, 'Facility retrieved successfully');
        } else {
            sendResponse(false, null, 'Facility not found', 404);
        }
    } else {
        // Get all facilities
        $result = $conn->query("SELECT * FROM facilities ORDER BY id ASC");
        $facilities = [];
        
        while ($row = $result->fetch_assoc()) {
            // Convert string numbers to actual numbers
            $row['id'] = intval($row['id']);
            $row['latitude'] = floatval($row['latitude']);
            $row['longitude'] = floatval($row['longitude']);
            $facilities[] = $row;
        }
        
        sendResponse(true, $facilities, 'Facilities retrieved successfully');
    }
}

/**
 * POST - Create new facility
 */
function handlePost($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $requiredFields = ['name', 'category', 'description', 'latitude', 'longitude'];
    $missingFields = validateFields($input, $requiredFields);
    
    if (!empty($missingFields)) {
        sendResponse(false, null, 'Missing required fields: ' . implode(', ', $missingFields), 400);
    }
    
    // Sanitize inputs
    $name = sanitizeInput($input['name']);
    $category = sanitizeInput($input['category']);
    $description = sanitizeInput($input['description']);
    $latitude = floatval($input['latitude']);
    $longitude = floatval($input['longitude']);
    $icon = isset($input['icon']) ? sanitizeInput($input['icon']) : 'map-pin';
    
    // Validate coordinates
    if ($latitude < -90 || $latitude > 90 || $longitude < -180 || $longitude > 180) {
        sendResponse(false, null, 'Invalid coordinates', 400);
    }
    
    // Insert into database
    $stmt = $conn->prepare("INSERT INTO facilities (name, category, description, latitude, longitude, icon) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("sssdds", $name, $category, $description, $latitude, $longitude, $icon);
    
    if ($stmt->execute()) {
        $newId = $conn->insert_id;
        sendResponse(true, ['id' => $newId], 'Facility created successfully', 201);
    } else {
        sendResponse(false, null, 'Failed to create facility: ' . $stmt->error, 500);
    }
}

/**
 * PUT - Update existing facility
 */
function handlePut($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $requiredFields = ['id', 'name', 'category', 'description', 'latitude', 'longitude'];
    $missingFields = validateFields($input, $requiredFields);
    
    if (!empty($missingFields)) {
        sendResponse(false, null, 'Missing required fields: ' . implode(', ', $missingFields), 400);
    }
    
    // Sanitize inputs
    $id = intval($input['id']);
    $name = sanitizeInput($input['name']);
    $category = sanitizeInput($input['category']);
    $description = sanitizeInput($input['description']);
    $latitude = floatval($input['latitude']);
    $longitude = floatval($input['longitude']);
    $icon = isset($input['icon']) ? sanitizeInput($input['icon']) : 'map-pin';
    
    // Validate coordinates
    if ($latitude < -90 || $latitude > 90 || $longitude < -180 || $longitude > 180) {
        sendResponse(false, null, 'Invalid coordinates', 400);
    }
    
    // Check if facility exists
    $checkStmt = $conn->prepare("SELECT id FROM facilities WHERE id = ?");
    $checkStmt->bind_param("i", $id);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();
    
    if ($checkResult->num_rows === 0) {
        sendResponse(false, null, 'Facility not found', 404);
    }
    
    // Update facility
    $stmt = $conn->prepare("UPDATE facilities SET name = ?, category = ?, description = ?, latitude = ?, longitude = ?, icon = ? WHERE id = ?");
    $stmt->bind_param("sssddsi", $name, $category, $description, $latitude, $longitude, $icon, $id);
    
    if ($stmt->execute()) {
        sendResponse(true, ['id' => $id], 'Facility updated successfully');
    } else {
        sendResponse(false, null, 'Failed to update facility: ' . $stmt->error, 500);
    }
}

/**
 * DELETE - Delete facility
 */
function handleDelete($conn) {
    // Get ID from query string or JSON body
    $id = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$id) {
        $input = json_decode(file_get_contents('php://input'), true);
        $id = isset($input['id']) ? intval($input['id']) : null;
    }
    
    if (!$id) {
        sendResponse(false, null, 'Facility ID is required', 400);
    }
    
    // Check if facility exists
    $checkStmt = $conn->prepare("SELECT id FROM facilities WHERE id = ?");
    $checkStmt->bind_param("i", $id);
    $checkStmt->execute();
    $checkResult = $checkStmt->get_result();
    
    if ($checkResult->num_rows === 0) {
        sendResponse(false, null, 'Facility not found', 404);
    }
    
    // Delete facility
    $stmt = $conn->prepare("DELETE FROM facilities WHERE id = ?");
    $stmt->bind_param("i", $id);
    
    if ($stmt->execute()) {
        sendResponse(true, null, 'Facility deleted successfully');
    } else {
        sendResponse(false, null, 'Failed to delete facility: ' . $stmt->error, 500);
    }
}

$conn->close();
?>
