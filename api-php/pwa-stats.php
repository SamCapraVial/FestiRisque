<?php
require_once 'config.php';

setCORSHeaders();

// Vérifier que c'est une requête GET
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

try {
    // Vérifier le token d'authentification
    $token = $_GET['token'] ?? '';
    
    if ($token !== ADMIN_TOKEN) {
        http_response_code(403);
        echo json_encode(['error' => 'Invalid authentication token']);
        exit();
    }
    
    // Connexion à la base de données
    $pdo = getDBConnection();
    
    // === STATISTIQUES D'INSTALLATION ===
    
    // Total d'installations
    $totalInstallsStmt = $pdo->query("SELECT COUNT(*) FROM pwa_installations");
    $totalInstalls = $totalInstallsStmt->fetchColumn();
    
    // Répartition par appareil
    $deviceStatsStmt = $pdo->query("
        SELECT 
            device_type,
            COUNT(*) as count,
            ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM pwa_installations), 2) as percentage
        FROM pwa_installations 
        GROUP BY device_type 
        ORDER BY count DESC
    ");
    $deviceStats = $deviceStatsStmt->fetchAll();
    
    // Statistiques par jour (30 derniers jours)
    $dailyStatsStmt = $pdo->query("
        SELECT 
            install_date as date,
            COUNT(*) as installs
        FROM pwa_installations 
        WHERE install_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY install_date 
        ORDER BY install_date DESC
    ");
    $dailyStats = $dailyStatsStmt->fetchAll();
    
    // Statistiques par heure
    $hourlyStatsStmt = $pdo->query("
        SELECT 
            install_hour as hour,
            COUNT(*) as count
        FROM pwa_installations 
        GROUP BY install_hour 
        ORDER BY install_hour
    ");
    $hourlyStatsRaw = $hourlyStatsStmt->fetchAll();
    
    // Créer un tableau de 24 heures avec des zéros
    $hourlyStats = array_fill(0, 24, 0);
    foreach ($hourlyStatsRaw as $hourStat) {
        $hourlyStats[$hourStat['hour']] = (int) $hourStat['count'];
    }
    
    // Installations récentes (10 dernières)
    $recentInstallsStmt = $pdo->query("
        SELECT 
            install_id,
            device_type,
            install_date,
            install_time,
            created_at
        FROM pwa_installations 
        ORDER BY created_at DESC 
        LIMIT 10
    ");
    $recentInstalls = $recentInstallsStmt->fetchAll();
    
    // === STATISTIQUES D'USAGE ===
    
    // Total d'utilisateurs actifs uniques
    $totalActiveUsersStmt = $pdo->query("SELECT COUNT(DISTINCT user_key) FROM pwa_usage");
    $totalActiveUsers = $totalActiveUsersStmt->fetchColumn();
    
    // Usage par jour (30 derniers jours)
    $dailyUsageStmt = $pdo->query("
        SELECT 
            usage_date as date,
            COUNT(*) as sessions,
            COUNT(DISTINCT device_type) as unique_devices
        FROM pwa_usage 
        WHERE usage_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY usage_date 
        ORDER BY usage_date DESC
    ");
    $dailyUsageStats = $dailyUsageStmt->fetchAll();
    
    // Répartition par appareil pour l'usage
    $usageDeviceStatsStmt = $pdo->query("
        SELECT 
            device_type,
            COUNT(*) as count,
            ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM pwa_usage), 2) as percentage
        FROM pwa_usage 
        GROUP BY device_type 
        ORDER BY count DESC
    ");
    $usageDeviceStats = $usageDeviceStatsStmt->fetchAll();
    
    // Moyenne d'utilisateurs par jour (7 derniers jours)
    $avgDailyUsersStmt = $pdo->query("
        SELECT 
            AVG(daily_sessions) as avg_sessions
        FROM (
            SELECT 
                usage_date,
                COUNT(*) as daily_sessions
            FROM pwa_usage 
            WHERE usage_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
            GROUP BY usage_date
        ) as daily_counts
    ");
    $avgDailyUsers = round($avgDailyUsersStmt->fetchColumn() ?: 0);
    
    // === STATISTIQUES SUPPLÉMENTAIRES ===
    
    // Croissance récente (comparaison semaine dernière vs cette semaine)
    $thisWeekStmt = $pdo->query("
        SELECT COUNT(*) FROM pwa_installations 
        WHERE install_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    ");
    $thisWeekInstalls = $thisWeekStmt->fetchColumn();
    
    $lastWeekStmt = $pdo->query("
        SELECT COUNT(*) FROM pwa_installations 
        WHERE install_date >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
        AND install_date < DATE_SUB(CURDATE(), INTERVAL 7 DAY)
    ");
    $lastWeekInstalls = $lastWeekStmt->fetchColumn();
    
    $growthRate = $lastWeekInstalls > 0 ? 
        round((($thisWeekInstalls - $lastWeekInstalls) / $lastWeekInstalls) * 100, 1) : 
        ($thisWeekInstalls > 0 ? 100 : 0);
    
    // Métadonnées
    $lastInstallStmt = $pdo->query("SELECT MAX(created_at) FROM pwa_installations");
    $lastInstall = $lastInstallStmt->fetchColumn();
    
    $lastUsageStmt = $pdo->query("SELECT MAX(created_at) FROM pwa_usage");
    $lastUsage = $lastUsageStmt->fetchColumn();
    
    // Assembler la réponse complète
    $response = [
        // Installations
        'total_installs' => (int) $totalInstalls,
        'device_stats' => $deviceStats,
        'daily_stats' => $dailyStats,
        'hourly_stats' => $hourlyStats,
        'recent_installs' => $recentInstalls,
        
        // Usage
        'total_active_users' => (int) $totalActiveUsers,
        'daily_usage_stats' => $dailyUsageStats,
        'usage_device_stats' => $usageDeviceStats,
        'avg_daily_users' => $avgDailyUsers,
        
        // Croissance
        'growth_rate' => $growthRate,
        'this_week_installs' => (int) $thisWeekInstalls,
        'last_week_installs' => (int) $lastWeekInstalls,
        
        // Métadonnées
        'last_updated' => $lastInstall ?: date('c'),
        'usage_last_updated' => $lastUsage ?: date('c'),
        'generated_at' => date('c'),
        'database_type' => 'MySQL (Ionos)',
        
        // Informations supplémentaires
        'stats_summary' => [
            'total_data_points' => (int) $totalInstalls + (int) $totalActiveUsers,
            'data_retention_days' => 365, // Configurable
            'last_7_days_installs' => (int) $thisWeekInstalls,
            'conversion_rate' => $totalActiveUsers > 0 && $totalInstalls > 0 ? 
                round(($totalActiveUsers / $totalInstalls) * 100, 2) : 0
        ]
    ];
    
    // Envoyer la réponse
    echo json_encode($response, JSON_PRETTY_PRINT);
    
    // Log de l'accès aux stats
    logError("Stats accessed", [
        'total_installs' => $totalInstalls,
        'total_users' => $totalActiveUsers,
        'admin_ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Failed to retrieve statistics',
        'timestamp' => date('c')
    ]);
    
    logError("Stats retrieval error", [
        'error' => $e->getMessage(),
        'trace' => $e->getTraceAsString()
    ]);
}
?> 