const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs').promises;
const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all routes
app.use(cors());

// Middleware pour parser JSON
app.use(express.json());

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, 'dist')));

// Chemins des fichiers de statistiques
const STATS_FILE = path.join(__dirname, 'pwa-stats.json');
const USAGE_FILE = path.join(__dirname, 'pwa-usage.json');

// Initialiser les fichiers de stats s'ils n'existent pas
async function initStatsFile() {
  try {
    await fs.access(STATS_FILE);
  } catch (error) {
    // Le fichier n'existe pas, le créer
    const initialData = {
      installations: [],
      totalInstalls: 0,
      lastUpdated: new Date().toISOString()
    };
    await fs.writeFile(STATS_FILE, JSON.stringify(initialData, null, 2));
    console.log('📊 Fichier de statistiques initialisé');
  }
}

async function initUsageFile() {
  try {
    await fs.access(USAGE_FILE);
  } catch (error) {
    // Le fichier n'existe pas, le créer
    const initialData = {
      dailyUsage: {},
      totalUsers: 0,
      lastUpdated: new Date().toISOString()
    };
    await fs.writeFile(USAGE_FILE, JSON.stringify(initialData, null, 2));
    console.log('📊 Fichier d\'usage PWA initialisé');
  }
}

// Fonction pour détecter le type d'appareil à partir du User-Agent
function detectDeviceType(userAgent) {
  const ua = userAgent.toLowerCase();
  
  if (ua.includes('iphone')) return 'iPhone';
  if (ua.includes('ipad')) return 'iPad';
  if (ua.includes('android') && ua.includes('mobile')) return 'Android Phone';
  if (ua.includes('android')) return 'Android Tablet';
  if (ua.includes('windows phone')) return 'Windows Phone';
  if (ua.includes('macintosh') || ua.includes('mac os x')) return 'Mac Desktop';
  if (ua.includes('windows')) return 'Windows Desktop';
  if (ua.includes('linux')) return 'Linux Desktop';
  
  return 'Unknown Device';
}

// API pour enregistrer une nouvelle installation PWA
app.post('/api/pwa-install', async (req, res) => {
  try {
    console.log('📱 Nouvelle installation PWA détectée');
    
    // Lire les données existantes
    const data = await fs.readFile(STATS_FILE, 'utf8');
    const stats = JSON.parse(data);
    
    // Créer l'enregistrement d'installation
    const installation = {
      id: Date.now() + Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toISOString(),
      date: new Date().toISOString().split('T')[0], // YYYY-MM-DD
      time: new Date().toTimeString().split(' ')[0], // HH:MM:SS
      hour: new Date().getHours(), // 0-23
      deviceType: detectDeviceType(req.headers['user-agent'] || ''),
      userAgent: req.headers['user-agent'] || 'Unknown',
      installationType: 'PWA',
      appVersion: req.body.appVersion || '2.3.55',
      referrer: req.headers.referer || req.headers.referrer || 'Direct'
    };
    
    // Vérifier si c'est un doublon récent (même device dans les 5 minutes)
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
    const isDuplicate = stats.installations.some(install => 
      install.deviceType === installation.deviceType && 
      install.timestamp > fiveMinutesAgo &&
      install.userAgent === installation.userAgent
    );
    
    if (!isDuplicate) {
      // Ajouter la nouvelle installation
      stats.installations.push(installation);
      stats.totalInstalls = stats.installations.length;
      stats.lastUpdated = new Date().toISOString();
      
      // Sauvegarder
      await fs.writeFile(STATS_FILE, JSON.stringify(stats, null, 2));
      
      console.log(`✅ Installation PWA enregistrée: ${installation.deviceType}`);
      res.json({ success: true, installationId: installation.id });
    } else {
      console.log('⚠️ Installation dupliquée ignorée');
      res.json({ success: true, message: 'Duplicate installation ignored' });
    }
    
  } catch (error) {
    console.error('❌ Erreur enregistrement installation:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// API pour enregistrer l'usage quotidien PWA
app.post('/api/pwa-usage', async (req, res) => {
  try {
    console.log('📊 Usage PWA quotidien détecté');
    
    // Lire les données d'usage existantes
    const data = await fs.readFile(USAGE_FILE, 'utf8');
    const usageStats = JSON.parse(data);
    
    const { date, deviceType, userAgent } = req.body;
    
    // Créer une clé unique basée sur device + userAgent pour éviter les doublons
    const userKey = Buffer.from(userAgent + deviceType).toString('base64').slice(0, 10);
    
    // Initialiser le jour si pas encore existant
    if (!usageStats.dailyUsage[date]) {
      usageStats.dailyUsage[date] = {
        uniqueUsers: new Set(),
        devices: {},
        totalSessions: 0
      };
    }
    
    const dayData = usageStats.dailyUsage[date];
    
    // Convertir le Set en Array pour la sérialisation, puis back en Set
    if (Array.isArray(dayData.uniqueUsers)) {
      dayData.uniqueUsers = new Set(dayData.uniqueUsers);
    }
    
    // Vérifier si c'est un nouvel utilisateur unique pour ce jour
    const isNewUser = !dayData.uniqueUsers.has(userKey);
    
    if (isNewUser) {
      dayData.uniqueUsers.add(userKey);
      dayData.totalSessions++;
      
      // Compter par device
      dayData.devices[deviceType] = (dayData.devices[deviceType] || 0) + 1;
      
      // Mettre à jour le total global d'utilisateurs uniques
      usageStats.totalUsers = new Set(
        Object.values(usageStats.dailyUsage)
          .flatMap(day => Array.from(day.uniqueUsers || []))
      ).size;
      
      // Convertir les Sets en Arrays pour la sérialisation JSON
      const serializedStats = {
        ...usageStats,
        dailyUsage: Object.fromEntries(
          Object.entries(usageStats.dailyUsage).map(([date, data]) => [
            date,
            {
              ...data,
              uniqueUsers: Array.from(data.uniqueUsers || [])
            }
          ])
        ),
        lastUpdated: new Date().toISOString()
      };
      
      // Sauvegarder
      await fs.writeFile(USAGE_FILE, JSON.stringify(serializedStats, null, 2));
      
      console.log(`✅ Usage PWA enregistré: ${deviceType} (${date})`);
      res.json({ success: true, isNewUser: true });
    } else {
      console.log('⚠️ Usage PWA déjà enregistré pour ce jour');
      res.json({ success: true, isNewUser: false });
    }
    
  } catch (error) {
    console.error('❌ Erreur enregistrement usage PWA:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// API pour récupérer les statistiques (protégée par un token simple)
app.get('/api/pwa-stats/:token', async (req, res) => {
  try {
    // Token simple de protection (vous pouvez le changer)
    const validToken = 'sam123';
    
    if (req.params.token !== validToken) {
      return res.status(403).json({ error: 'Token invalide' });
    }
    
    // Lire les statistiques d'installation
    const installData = await fs.readFile(STATS_FILE, 'utf8');
    const installStats = JSON.parse(installData);
    
    // Lire les statistiques d'usage
    let usageData = null;
    try {
      const usageFileData = await fs.readFile(USAGE_FILE, 'utf8');
      usageData = JSON.parse(usageFileData);
    } catch (error) {
      console.log('⚠️ Fichier usage non trouvé, création...');
      await initUsageFile();
      usageData = { dailyUsage: {}, totalUsers: 0 };
    }
    
    // Calculer des statistiques d'installation
    const deviceStats = {};
    const dailyInstallStats = {};
    const hourlyStats = Array(24).fill(0);
    
    installStats.installations.forEach(install => {
      // Stats par appareil
      deviceStats[install.deviceType] = (deviceStats[install.deviceType] || 0) + 1;
      
      // Stats par jour
      dailyInstallStats[install.date] = (dailyInstallStats[install.date] || 0) + 1;
      
      // Stats par heure
      hourlyStats[install.hour]++;
    });
    
    // Calculer les statistiques d'usage quotidien
    const dailyUsageStats = {};
    const usageDeviceStats = {};
    let totalActiveUsers = 0;
    
    Object.entries(usageData.dailyUsage || {}).forEach(([date, dayData]) => {
      dailyUsageStats[date] = dayData.totalSessions || 0;
      totalActiveUsers += dayData.totalSessions || 0;
      
      // Agréger les stats d'appareils d'usage
      Object.entries(dayData.devices || {}).forEach(([device, count]) => {
        usageDeviceStats[device] = (usageDeviceStats[device] || 0) + count;
      });
    });
    
    // Calculer la moyenne d'utilisateurs par jour (30 derniers jours)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    let recentUsage = 0;
    let recentDays = 0;
    Object.entries(dailyUsageStats).forEach(([date, usage]) => {
      const usageDate = new Date(date);
      if (usageDate >= thirtyDaysAgo) {
        recentUsage += usage;
        recentDays++;
      }
    });
    
    const avgDailyUsers = recentDays > 0 ? Math.round(recentUsage / recentDays) : 0;
    
    // Préparer les données pour les graphiques
    const response = {
      // Stats d'installation
      totalInstalls: installStats.totalInstalls,
      deviceStats,
      dailyStats: dailyInstallStats,
      hourlyStats,
      recentInstalls: installStats.installations.slice(-10).reverse(),
      
      // Stats d'usage quotidien
      totalActiveUsers: usageData.totalUsers || 0,
      dailyUsageStats,
      usageDeviceStats,
      avgDailyUsers,
      
      // Métadonnées
      lastUpdated: installStats.lastUpdated,
      usageLastUpdated: usageData.lastUpdated || new Date().toISOString(),
      
      installationsOverTime: installStats.installations.map(install => ({
        date: install.date,
        time: install.time,
        deviceType: install.deviceType,
        timestamp: install.timestamp
      }))
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('❌ Erreur récupération statistiques:', error);
    res.status(500).json({ error: error.message });
  }
});

// For SPA routing - redirect all requests to index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Initialiser les fichiers de stats au démarrage
Promise.all([initStatsFile(), initUsageFile()]).then(() => {
  // Start the server
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser`);
    console.log(`📊 Stats API disponible sur /api/pwa-stats/sam123`);
    console.log(`📱 Usage API disponible sur /api/pwa-usage`);
  });
}).catch(error => {
  console.error('❌ Erreur initialisation:', error);
  process.exit(1);
}); 