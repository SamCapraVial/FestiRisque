<?php
// Configuration de la base de données Ionos
// ⚠️ IMPORTANT : Remplacez ces valeurs par vos vraies informations Ionos

// Informations de connexion Ionos MySQL
define('DB_HOST', 'db5018135390.hosting-data.io');
define('DB_NAME', 'dbs14389940'); // Nom de la base de données visible dans phpMyAdmin
define('DB_USER', 'dbu3334050');
define('DB_PASS', 'Lolonellou26140!@');
define('DB_CHARSET', 'utf8mb4');

// Token d'accès admin pour les statistiques
define('ADMIN_TOKEN', 'sam123');

// Configuration CORS pour permettre les requêtes depuis votre domaine
define('ALLOWED_ORIGINS', [
    'https://festirisque.fr', // Votre domaine principal
    'https://www.festirisque.fr', // Avec www
    'http://localhost:3000', // Pour les tests en local
    'http://localhost:5173' // Pour Vite en développement
]);

// Fonction de connexion à la base de données
function getDBConnection() {
    try {
        $dsn = "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed']);
        exit();
    }
}

// Fonction pour configurer les headers CORS
function setCORSHeaders() {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    
    if (in_array($origin, ALLOWED_ORIGINS)) {
        header("Access-Control-Allow-Origin: $origin");
    } else {
        header("Access-Control-Allow-Origin: *"); // Temporaire pour les tests
    }
    
    header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
    header("Access-Control-Allow-Headers: Content-Type, Authorization");
    header("Content-Type: application/json; charset=UTF-8");
}

// Fonction pour détecter le type d'appareil
function detectDeviceType($userAgent) {
    $ua = strtolower($userAgent);
    
    if (strpos($ua, 'iphone') !== false) return 'iPhone';
    if (strpos($ua, 'ipad') !== false) return 'iPad';
    if (strpos($ua, 'android') !== false && strpos($ua, 'mobile') !== false) return 'Android Phone';
    if (strpos($ua, 'android') !== false) return 'Android Tablet';
    if (strpos($ua, 'windows phone') !== false) return 'Windows Phone';
    if (strpos($ua, 'macintosh') !== false || strpos($ua, 'mac os x') !== false) return 'Mac Desktop';
    if (strpos($ua, 'windows') !== false) return 'Windows Desktop';
    if (strpos($ua, 'linux') !== false) return 'Linux Desktop';
    
    return 'Unknown Device';
}

// Fonction pour obtenir un hash de l'IP (anonymisation)
function getIPHash() {
    $ip = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    return hash('sha256', $ip . 'festirisque_salt'); // Sel pour la sécurité
}

// Fonction pour obtenir une clé utilisateur unique (anonymisée)
function getUserKey($userAgent, $deviceType) {
    $data = $userAgent . $deviceType . getIPHash();
    return substr(hash('sha256', $data), 0, 32);
}

// Fonction pour log les erreurs (utile pour le debug)
function logError($message, $context = []) {
    $logData = [
        'timestamp' => date('Y-m-d H:i:s'),
        'message' => $message,
        'context' => $context,
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown'
    ];
    
    // Log dans un fichier (optionnel)
    error_log(json_encode($logData), 3, __DIR__ . '/pwa_errors.log');
}

// Gestion des requêtes OPTIONS (preflight CORS)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    setCORSHeaders();
    http_response_code(200);
    exit();
}
?> 