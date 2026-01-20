// Sword Model Configuration
(function() {
    'use strict';
    
    const swordConfig = {
        name: 'Sword',
        path: 'Weapons/uploads_files_5248887_sword.fbx',
        type: 'fbx',
        textures: null
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.Sword = swordConfig;
})();
