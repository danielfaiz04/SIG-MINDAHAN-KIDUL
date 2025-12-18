<?php
/**
 * Roads API
 * RESTful API endpoint untuk data jalan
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
 * GET - Retrieve roads data
 */
function handleGet($conn) {
    $result = $conn->query("SELECT * FROM roads ORDER BY road_group ASC, point_order ASC");
    
    // Group roads by road_group
    $roadsData = [];
    $currentGroup = null;
    $currentRoad = null;
    
    while ($row = $result->fetch_assoc()) {
        $group = intval($row['road_group']);
        
        if ($group !== $currentGroup) {
            if ($currentRoad !== null) {
                $roadsData[] = $currentRoad;
            }
            
            $currentGroup = $group;
            $currentRoad = [
                'id' => $group,
                'name' => $row['name'],
                'coordinates' => []
            ];
        }
        
        $currentRoad['coordinates'][] = [
            floatval($row['latitude']),
            floatval($row['longitude'])
        ];
    }
    
    // Add last road
    if ($currentRoad !== null) {
        $roadsData[] = $currentRoad;
    }
    
    sendResponse(true, $roadsData, 'Roads retrieved successfully');
}

/**
 * POST - Create new road
 */
function handlePost($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (!isset($input['name']) || !isset($input['coordinates']) || !is_array($input['coordinates'])) {
        sendResponse(false, null, 'Name and coordinates array are required', 400);
    }
    
    $name = sanitizeInput($input['name']);
    $coordinates = $input['coordinates'];
    
    if (count($coordinates) < 2) {
        sendResponse(false, null, 'At least 2 coordinates are required for a road', 400);
    }
    
    // Get next road_group number
    $result = $conn->query("SELECT MAX(road_group) as max_group FROM roads");
    $row = $result->fetch_assoc();
    $roadGroup = ($row['max_group'] ?? 0) + 1;
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        $stmt = $conn->prepare("INSERT INTO roads (name, road_group, point_order, latitude, longitude) VALUES (?, ?, ?, ?, ?)");
        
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
            
            $stmt->bind_param("siidd", $name, $roadGroup, $order, $latitude, $longitude);
            $stmt->execute();
        }
        
        $conn->commit();
        sendResponse(true, ['id' => $roadGroup], 'Road created successfully', 201);
        
    } catch (Exception $e) {
        $conn->rollback();
        sendResponse(false, null, 'Failed to create road: ' . $e->getMessage(), 500);
    }
}

/**
 * PUT - Update existing road
 */
function handlePut($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Validate required fields
    if (!isset($input['id']) || !isset($input['name']) || !isset($input['coordinates']) || !is_array($input['coordinates'])) {
        sendResponse(false, null, 'ID, name, and coordinates array are required', 400);
    }
    
    $roadGroup = intval($input['id']);
    $name = sanitizeInput($input['name']);
    $coordinates = $input['coordinates'];
    
    if (count($coordinates) < 2) {
        sendResponse(false, null, 'At least 2 coordinates are required for a road', 400);
    }
    
    // Check if road exists
    $checkStmt = $conn->prepare("SELECT COUNT(*) as count FROM roads WHERE road_group = ?");
    $checkStmt->bind_param("i", $roadGroup);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $row = $result->fetch_assoc();
    
    if ($row['count'] == 0) {
        sendResponse(false, null, 'Road not found', 404);
    }
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        // Delete existing points
        $deleteStmt = $conn->prepare("DELETE FROM roads WHERE road_group = ?");
        $deleteStmt->bind_param("i", $roadGroup);
        $deleteStmt->execute();
        
        // Insert new points
        $stmt = $conn->prepare("INSERT INTO roads (name, road_group, point_order, latitude, longitude) VALUES (?, ?, ?, ?, ?)");
        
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
            
            $stmt->bind_param("siidd", $name, $roadGroup, $order, $latitude, $longitude);
            $stmt->execute();
        }
        
        $conn->commit();
        sendResponse(true, ['id' => $roadGroup], 'Road updated successfully');
        
    } catch (Exception $e) {
        $conn->rollback();
        sendResponse(false, null, 'Failed to update road: ' . $e->getMessage(), 500);
    }
}

/**
 * DELETE - Delete road
 */
function handleDelete($conn) {
    // Get ID from query string or JSON body
    $roadGroup = isset($_GET['id']) ? intval($_GET['id']) : null;
    
    if (!$roadGroup) {
        $input = json_decode(file_get_contents('php://input'), true);
        $roadGroup = isset($input['id']) ? intval($input['id']) : null;
    }
    
    if (!$roadGroup) {
        sendResponse(false, null, 'Road ID is required', 400);
    }
    
    // Check if road exists
    $checkStmt = $conn->prepare("SELECT COUNT(*) as count FROM roads WHERE road_group = ?");
    $checkStmt->bind_param("i", $roadGroup);
    $checkStmt->execute();
    $result = $checkStmt->get_result();
    $row = $result->fetch_assoc();
    
    if ($row['count'] == 0) {
        sendResponse(false, null, 'Road not found', 404);
    }
    
    // Delete road
    $stmt = $conn->prepare("DELETE FROM roads WHERE road_group = ?");
    $stmt->bind_param("i", $roadGroup);
    
    if ($stmt->execute()) {
        sendResponse(true, null, 'Road deleted successfully');
    } else {
        sendResponse(false, null, 'Failed to delete road: ' . $stmt->error, 500);
    }
}

$conn->close();
?>
