<?php
/**
 * Village Boundary API
 * RESTful API endpoint untuk data batas desa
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
    case 'PUT':
        handlePut($conn);
        break;
    default:
        sendResponse(false, null, 'Method not allowed', 405);
}

/**
 * GET - Retrieve village boundary coordinates
 */
function handleGet($conn) {
    $result = $conn->query("SELECT latitude, longitude FROM village_boundary ORDER BY point_order ASC");
    $coordinates = [];
    
    while ($row = $result->fetch_assoc()) {
        $coordinates[] = [
            floatval($row['latitude']),
            floatval($row['longitude'])
        ];
    }
    
    sendResponse(true, $coordinates, 'Village boundary retrieved successfully');
}

/**
 * PUT - Update village boundary coordinates (bulk update)
 */
function handlePut($conn) {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!isset($input['coordinates']) || !is_array($input['coordinates'])) {
        sendResponse(false, null, 'Coordinates array is required', 400);
    }
    
    $coordinates = $input['coordinates'];
    
    if (count($coordinates) < 3) {
        sendResponse(false, null, 'At least 3 coordinates are required for a polygon', 400);
    }
    
    // Start transaction
    $conn->begin_transaction();
    
    try {
        // Delete existing boundary
        $conn->query("DELETE FROM village_boundary");
        
        // Insert new coordinates
        $stmt = $conn->prepare("INSERT INTO village_boundary (point_order, latitude, longitude) VALUES (?, ?, ?)");
        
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
            
            $stmt->bind_param("idd", $order, $latitude, $longitude);
            $stmt->execute();
        }
        
        // Commit transaction
        $conn->commit();
        sendResponse(true, null, 'Village boundary updated successfully');
        
    } catch (Exception $e) {
        // Rollback transaction on error
        $conn->rollback();
        sendResponse(false, null, 'Failed to update boundary: ' . $e->getMessage(), 500);
    }
}

$conn->close();
?>
