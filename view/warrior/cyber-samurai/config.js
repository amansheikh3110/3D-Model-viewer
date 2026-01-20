// Cyber Samurai Model Configuration
(function() {
    'use strict';
    
    const cyberSamuraiConfig = {
        name: 'Cyber Samurai',
        path: 'Warriors/cyber_samurai.glb',
        type: 'glb',
        textures: null, // GLB has embedded textures
        background: null // No custom background (uses default)
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.CyberSamurai = cyberSamuraiConfig;
})();
