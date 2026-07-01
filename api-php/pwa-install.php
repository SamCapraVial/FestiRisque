<?php
require_once 'config.php';

setCORSHeaders();

// Vérifier que c'est une requête POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

try {
    // Lire les données JSON de la requête
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON data']);
        exit();
    }
    
    // Extraire les données
    $appVersion = $input['app_version'] ?? '2.3.55';
    $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? $input['user_agent'] ?? 'Unknown';
    $userLanguage = $input['user_language'] ?? 'fr-FR';
    $userPlatform = $input['user_platform'] ?? 'Unknown';
    
    // Générer les données dérivées
    $deviceType = detectDeviceType($userAgent);
    $ipHash = getIPHash();
    $installId = uniqid('pwa_') . '_' . time();
    
    $now = new DateTime();
    $installDate = $now->format('Y-m-d');
    $installTime = $now->format('H:i:s');
    $installHour = (int) $now->format('H');
    
    // Connexion à la base de données
    $pdo = getDBConnection();
    
    // Vérifier les doublons récents (même device dans les 5 minutes)
    $fiveMinutesAgo = $now->modify('-5 minutes')->format('Y-m-d H:i:s');
    
    $duplicateCheck = $pdo->prepare("
        SELECT COUNT(*) FROM pwa_installations 
        WHERE device_type = ? 
        AND ip_hash = ? 
        AND created_at > ?
    ");
    $duplicateCheck->execute([$deviceType, $ipHash, $fiveMinutesAgo]);
    
    if ($duplicateCheck->fetchColumn() > 0) {
        echo json_encode([
            'success' => true,
            'message' => 'Duplicate installation ignored',
            'install_id' => null
        ]);
        exit();
    }
    
    // Insérer la nouvelle installation
    $stmt = $pdo->prepare("
        INSERT INTO pwa_installations (
            install_id, app_version, install_date, install_time, install_hour,
            device_type, user_agent, user_language, user_platform, ip_hash
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $success = $stmt->execute([
        $installId, $appVersion, $installDate, $installTime, $installHour,
        $deviceType, $userAgent, $userLanguage, $userPlatform, $ipHash
    ]);
    
    if ($success) {
        // Obtenir le total d'installations
        $totalStmt = $pdo->query("SELECT COUNT(*) FROM pwa_installations");
        $totalInstalls = $totalStmt->fetchColumn();
        
        // Mettre à jour le cache des stats (optionnel)
        updateStatsCache($pdo, $installDate);
        
        echo json_encode([
            'success' => true,
            'install_id' => $installId,
            'total_installs' => $totalInstalls,
            'device_type' => $deviceType,
            'timestamp' => $now->format('c')
        ]);
        
        // Log de succès
        logError("PWA installation recorded", [
            'install_id' => $installId,
            'device_type' => $deviceType,
            'total_installs' => $totalInstalls
        ]);
        
    } else {
        throw new Exception('Failed to insert installation record');
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Installation recording failed'
    ]);
    
    logError("PWA installation error", [
        'error' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}

// Fonction pour mettre à jour le cache des statistiques
function updateStatsCache($pdo, $date) {
    try {
        // Calculer les stats du jour
        $stmt = $pdo->prepare("
            SELECT 
                COUNT(*) as total_installs,
                COUNT(DISTINCT device_type) as unique_devices
            FROM pwa_installations 
            WHERE install_date = ?
        ");
        $stmt->execute([$date]);
        $dailyStats = $stmt->fetch();
        
        // Répartition par appareil pour ce jour
        $deviceStmt = $pdo->prepare("
            SELECT device_type, COUNT(*) as count
            FROM pwa_installations 
            WHERE install_date = ?
            GROUP BY device_type
        ");
        $deviceStmt->execute([$date]);
        $deviceBreakdown = $deviceStmt->fetchAll();
        
        // Répartition par heure pour ce jour
        $hourlyStmt = $pdo->prepare("
            SELECT install_hour, COUNT(*) as count
            FROM pwa_installations 
            WHERE install_date = ?
            GROUP BY install_hour
            ORDER BY install_hour
        ");
        $hourlyStmt->execute([$date]);
        $hourlyBreakdown = $hourlyStmt->fetchAll();
        
        // Insérer ou mettre à jour le cache
        $cacheStmt = $pdo->prepare("
            INSERT INTO pwa_stats_cache 
            (stat_date, total_installs, device_breakdown, hourly_breakdown)
            VALUES (?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
            total_installs = VALUES(total_installs),
            device_breakdown = VALUES(device_breakdown),
            hourly_breakdown = VALUES(hourly_breakdown),
            updated_at = CURRENT_TIMESTAMP
        ");
        
        $cacheStmt->execute([
            $date,
            $dailyStats['total_installs'],
            json_encode($deviceBreakdown),
            json_encode($hourlyBreakdown)
        ]);
        
    } catch (Exception $e) {
        logError("Cache update failed", ['error' => $e->getMessage()]);
    }
}
?> 