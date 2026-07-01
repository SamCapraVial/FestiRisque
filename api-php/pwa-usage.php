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
    $usageDate = $input['usage_date'] ?? date('Y-m-d');
    $userAgent = $_SERVER['HTTP_USER_AGENT'] ?? $input['user_agent'] ?? 'Unknown';
    $deviceType = detectDeviceType($userAgent);
    $ipHash = getIPHash();
    $userKey = getUserKey($userAgent, $deviceType);
    $userAgentHash = hash('sha256', $userAgent);
    
    // Connexion à la base de données
    $pdo = getDBConnection();
    
    // Essayer d'insérer l'usage (ou l'ignorer s'il existe déjà)
    $stmt = $pdo->prepare("
        INSERT IGNORE INTO pwa_usage 
        (usage_date, user_key, device_type, user_agent_hash, ip_hash, session_count)
        VALUES (?, ?, ?, ?, ?, 1)
    ");
    
    $inserted = $stmt->execute([$usageDate, $userKey, $deviceType, $userAgentHash, $ipHash]);
    $wasNewUser = $stmt->rowCount() > 0;
    
    if ($wasNewUser) {
        // Nouvel utilisateur pour ce jour
        
        // Obtenir les statistiques mises à jour
        $totalUsersStmt = $pdo->prepare("
            SELECT COUNT(DISTINCT user_key) as total_users
            FROM pwa_usage
        ");
        $totalUsersStmt->execute();
        $totalUsers = $totalUsersStmt->fetchColumn();
        
        // Obtenir les sessions du jour
        $dailySessionsStmt = $pdo->prepare("
            SELECT COUNT(*) as daily_sessions
            FROM pwa_usage 
            WHERE usage_date = ?
        ");
        $dailySessionsStmt->execute([$usageDate]);
        $dailySessions = $dailySessionsStmt->fetchColumn();
        
        // Mettre à jour le cache des stats d'usage
        updateUsageStatsCache($pdo, $usageDate);
        
        echo json_encode([
            'success' => true,
            'is_new_user' => true,
            'total_users' => $totalUsers,
            'daily_sessions' => $dailySessions,
            'device_type' => $deviceType,
            'usage_date' => $usageDate
        ]);
        
        logError("PWA usage recorded", [
            'user_key' => substr($userKey, 0, 8) . '...',
            'device_type' => $deviceType,
            'total_users' => $totalUsers,
            'daily_sessions' => $dailySessions
        ]);
        
    } else {
        // Utilisateur déjà enregistré pour ce jour
        
        // Obtenir les stats actuelles
        $totalUsersStmt = $pdo->prepare("
            SELECT COUNT(DISTINCT user_key) as total_users
            FROM pwa_usage
        ");
        $totalUsersStmt->execute();
        $totalUsers = $totalUsersStmt->fetchColumn();
        
        $dailySessionsStmt = $pdo->prepare("
            SELECT COUNT(*) as daily_sessions
            FROM pwa_usage 
            WHERE usage_date = ?
        ");
        $dailySessionsStmt->execute([$usageDate]);
        $dailySessions = $dailySessionsStmt->fetchColumn();
        
        echo json_encode([
            'success' => true,
            'is_new_user' => false,
            'total_users' => $totalUsers,
            'daily_sessions' => $dailySessions,
            'device_type' => $deviceType,
            'usage_date' => $usageDate,
            'message' => 'Usage already recorded for today'
        ]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Usage recording failed'
    ]);
    
    logError("PWA usage error", [
        'error' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}

// Fonction pour mettre à jour le cache des statistiques d'usage
function updateUsageStatsCache($pdo, $date) {
    try {
        // Calculer les stats d'usage du jour
        $stmt = $pdo->prepare("
            SELECT 
                COUNT(*) as total_sessions,
                COUNT(DISTINCT device_type) as unique_devices
            FROM pwa_usage 
            WHERE usage_date = ?
        ");
        $stmt->execute([$date]);
        $dailyUsageStats = $stmt->fetch();
        
        // Répartition par appareil pour l'usage de ce jour
        $deviceStmt = $pdo->prepare("
            SELECT device_type, COUNT(*) as count
            FROM pwa_usage 
            WHERE usage_date = ?
            GROUP BY device_type
        ");
        $deviceStmt->execute([$date]);
        $usageDeviceBreakdown = $deviceStmt->fetchAll();
        
        // Total d'utilisateurs uniques globaux
        $totalUsersStmt = $pdo->query("SELECT COUNT(DISTINCT user_key) FROM pwa_usage");
        $totalActiveUsers = $totalUsersStmt->fetchColumn();
        
        // Mettre à jour ou insérer dans le cache
        $cacheStmt = $pdo->prepare("
            INSERT INTO pwa_stats_cache 
            (stat_date, total_active_users, device_breakdown)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE
            total_active_users = VALUES(total_active_users),
            device_breakdown = CASE 
                WHEN device_breakdown IS NULL THEN VALUES(device_breakdown)
                ELSE JSON_MERGE_PATCH(COALESCE(device_breakdown, '{}'), VALUES(device_breakdown))
            END,
            updated_at = CURRENT_TIMESTAMP
        ");
        
        $cacheStmt->execute([
            $date,
            $totalActiveUsers,
            json_encode(['usage' => $usageDeviceBreakdown])
        ]);
        
    } catch (Exception $e) {
        logError("Usage cache update failed", ['error' => $e->getMessage()]);
    }
}
?> 