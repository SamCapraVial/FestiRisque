const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('electron', {
    // Ajouter ici des fonctionnalités spécifiques plus tard
});