-- Base de données FestiRisque PWA Statistics
-- À exécuter dans phpMyAdmin ou interface MySQL d'Ionos

-- Table pour les installations PWA
CREATE TABLE pwa_installations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    install_id VARCHAR(50) UNIQUE NOT NULL,
    app_version VARCHAR(20) DEFAULT '2.3.55',
    install_date DATE NOT NULL,
    install_time TIME NOT NULL,
    install_hour TINYINT NOT NULL,
    device_type VARCHAR(50) NOT NULL,
    user_agent TEXT,
    user_language VARCHAR(10),
    user_platform VARCHAR(50),
    ip_hash VARCHAR(64),
    country VARCHAR(50) DEFAULT 'Unknown',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_date (install_date),
    INDEX idx_device (device_type),
    INDEX idx_hour (install_hour)
);

-- Table pour l'usage quotidien PWA  
CREATE TABLE pwa_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usage_date DATE NOT NULL,
    user_key VARCHAR(32) NOT NULL,
    device_type VARCHAR(50) NOT NULL,
    user_agent_hash VARCHAR(64),
    ip_hash VARCHAR(64),
    session_count INT DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_daily_user (usage_date, user_key),
    INDEX idx_date (usage_date),
    INDEX idx_device (device_type)
);

-- Table des statistiques agrégées (pour performance)
CREATE TABLE pwa_stats_cache (
    id INT AUTO_INCREMENT PRIMARY KEY,
    stat_date DATE NOT NULL,
    total_installs INT DEFAULT 0,
    total_active_users INT DEFAULT 0,
    device_breakdown JSON,
    hourly_breakdown JSON,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_date (stat_date)
);

-- Vues pour faciliter les requêtes
CREATE VIEW v_daily_stats AS
SELECT 
    install_date as date,
    COUNT(*) as installs,
    COUNT(DISTINCT device_type) as unique_devices
FROM pwa_installations 
GROUP BY install_date
ORDER BY install_date DESC;

CREATE VIEW v_device_stats AS
SELECT 
    device_type,
    COUNT(*) as install_count,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM pwa_installations), 2) as percentage
FROM pwa_installations 
GROUP BY device_type
ORDER BY install_count DESC;

-- Index pour optimiser les performances
CREATE INDEX idx_install_datetime ON pwa_installations(install_date, install_time);
CREATE INDEX idx_usage_datetime ON pwa_usage(usage_date, created_at); 