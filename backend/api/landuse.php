<?php
/**
 * Land Use API
 * RESTful API endpoint untuk data penggunaan lahan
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
 * GET - Retrieve land use data
 */
function handleGet($conn) {
    $result = $conn->query("SELECT * FROM land_use ORDER BY area_group ASC, point_order ASC");
    
    // Group land use by area_group
    $landUseData = [];
    $currentGroup = null;
    $currentArea = null;
    
    while ($row = $result->fetch_assoc()) {
        $group = intval($row['area_group']);
        
        if ($group !== $currentGroup) {
            if ($currentArea !== null) {
                $landUseData[] = $currentArea;
            }
            
            $currentGroup = $group;
            $currentArea = [
                'id' => $group,
                'name' => $row['name'],
                'type' => $row['type'],
                'color' => $row['color'],
                'coordinates' => []
            ];
        }
        
        $currentArea['coordinates'][] = [
            floatval($row['latitude']),
            floatval($row['longitude'])
        ];
    }
    
    // Add last area
    if ($currentArea !== null) {
        $landUseData[] = $currentArea;
    }
    
    sendResponse(true, $landUseData, 'Land use data retrieved successfully');
}

/**
 * POST - Create new land use area
 */
function handlePost($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $requiredFields = ['name', 'type', 'color', 'coordinates'];
    $missingFields = validateFields($input, $requiredFields);
    
    if (!empty($missingFields)) {
        sendResponse(false, null, 'Missing required fields: ' . implode(', ', $missingFields), 400);
    }
    
    if (!is_array($input['coordinates'])) {
        sendResponse(false, null, 'Coordinates must be an array', 400);
    }
    
    $name = sanitizeInput($input['name']);
    $type = sanitizeInput($input['type']);
    $color = sanitizeInput($input['color']);
    $coordinates = $input['coordinates'];
    
    if (count($coordinates) < 3) {
        sendResponse(false, null, 'At least 3 coordinates are required for a polygon', 400);
    }
    
    // Validate color format (hex color)
    if (!preg_match('/^#[0-9A-Fa-f]{6}$/', $color)) {
        sendResponse(false, null, 'Invalid color format. Use hex format (e.g., #ff9999)', 400);
    }
    
    // Get next area_group number
    $result = $conn->query("SELECT MAX(area_group) as max_group FROM land_use");
    $row = $result->fetch_assoc();
    $areaGroup = ($row['max_group'] ?? 0) + 1;
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        $stmt = $conn->prepare("INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)");
        
        foreach ($coordinates as $index => $coord) {
            if (!isset($coord[0]) || !isset($coord[1])) {
                throw new Exception('Invalid coordinate format at index ' . $index);
            }
            
            $latitude = floatval($coord[0]);
            $longitude = floatval($coord[1]);
            $order = $index + 1;
            
            // Validate coordinates
            if ($latitude < -90 || $latitude > 90 || $longitude < -180 || $longitude > 180) {
                throw new Exception('Invalid coordinates at index ' . $index);
            }
            
            $stmt->bind_param("sssidd", $name, $type, $color, $areaGroup, $order, $latitude, $longitude);
            $stmt->execute();
        }
        
        $conn->commit();
        sendResponse(true, ['id' => $areaGroup], 'Land use area created successfully', 201);
        
    } catch (Exception $e) {
        $conn->rollback();
        sendResponse(false, null, 'Failed to create land use area: ' . $e->getMessage(), 500);
    }
}

/**
 * PUT - Update existing land use area
 */
function handlePut($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    $requiredFields = ['id', 'name', 'type', 'color', 'coordinates'];
    $missingFields = validateFields($input, $requiredFields);
    
    if (!empty($missingFields)) {
        sendResponse(false, null, 'Missing required fields: ' . implode(', ', $missingFields), 400);
    }
    
    if (!is_array($input['coordinates'])) {
        sendResponse(false, null, 'Coordinates must be an array', 400);
    }
    
    $areaGroup = intval($input['id']);
    $name = sanitizeInput($input['name']);
    $type = sanitizeInput($input['type']);
    $color = sanitizeInput($input['color']);
    $coordinates = $input['coordinates'];
    
    if (count($coordinates) < 3) {
        sendResponse(false, null, 'At least 3 coordinates are required for a polygon', 400);
    }
    
    // Validate color format
    if (!preg_match('/^#[0-9A-Fa-f]{6}$/', $color)) {
        sendResponse(false, null, 'Invalid color format. Use hex format (e.g., #ff9999)', 400);
    }
    
    // Check if area exists
    $checkStmt = $conn->prepare("SELECT COUNT(*) as count FROM land_use WHERE area_group = ?");
    $checkStmt->bind_param("i", $areaGroup);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $row = $result->fetch_assoc();
    
    if ($row['count'] == 0) {
        sendResponse(false, null, 'Land use area not found', 404);
    }
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        // Delete existing points
        $deleteStmt = $conn->prepare("DELETE FROM land_use WHERE area_group = ?");
        $deleteStmt->bind_param("i", $areaGroup);
        $deleteStmt->execute();
        
        // Insert new points
        $stmt = $conn->prepare("INSERT INTO land_use (name, type, color, area_group, point_order, latitude, longitude) VALUES (?, ?, ?, ?, ?, ?, ?)");
        
        foreach ($coordinates as $index => $coord) {
            if (!isset($coord[0]) || !isset($coord[1])) {
                throw new Exception('Invalid coordinate format at index ' . $index);
            }
            
            $latitude = floatval($coord[0]);
            $longitude = floatval($coord[1]);
            $order = $index + 1;
            
            // Validate coordinates
            if ($latitude < -90 || $latitude > 90 || $longitude < -180 || $longitude > 180) {
                throw new Exception('Invalid coordinates at index ' . $index);
            }
            
            $stmt->bind_param("sssiidd", $name, $type, $color, $areaGroup, $order, $latitude, $longitude);
            $stmt->execute();
        }
        
        $conn->commit();
        sendResponse(true, ['id' => $areaGroup], 'Land use area updated successfully');
        
    } catch (Exception $e) {
        $conn->rollback();
        sendResponse(false, null, 'Failed to update land use area: ' . $e->getMessage(), 500);
    }
}

/**
 * DELETE - Delete land use area
 */
function handleDelete($conn) {
    // Get ID from query string or JSON body
    $areaGroup = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$areaGroup) {
        $input = json_decode(file_get_contents('php://input'), true);
        $areaGroup = isset($input['id']) ? intval($input['id']) : null;
    }
    
    if (!$areaGroup) {
        sendResponse(false, null, 'Land use area ID is required', 400);
    }
    
    // Check if area exists
    $checkStmt = $conn->prepare("SELECT COUNT(*) as count FROM land_use WHERE area_group = ?");
    $checkStmt->bind_param("i", $areaGroup);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $row = $result->fetch_assoc();
    
    if ($row['count'] == 0) {
        sendResponse(false, null, 'Land use area not found', 404);
    }
    
    // Delete area
    $stmt = $conn->prepare("DELETE FROM land_use WHERE area_group = ?");
    $stmt->bind_param("i", $areaGroup);
    
    if ($stmt->execute()) {
        sendResponse(true, null, 'Land use area deleted successfully');
    } else {
        sendResponse(false, null, 'Failed to delete land use area: ' . $stmt->error, 500);
    }
}

$conn->close();
?>
