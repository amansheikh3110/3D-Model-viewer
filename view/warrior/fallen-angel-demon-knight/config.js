// Fallen Angel Demon Knight Model Configuration
(function() {
    'use strict';
    
    const fallenAngelConfig = {
        name: 'Fallen Angel Demon Knight',
        path: 'Warriors/fallen_angel_demon_knight_with_dual_wings.glb',
        type: 'glb',
        textures: null, // GLB has embedded textures
        background: 'backgrounds/Fallen Angel Demon Knight.jpg', // Custom background for this model
        backgroundMusic: 'bg_music/raaone_theme.mp3' // Background music for this model only
        // VIDEO CODE - COMMENTED OUT (can be re-enabled later)
        // introVideo: 'clips/Fireball_6___4k_res.mp4' // Intro video that plays when loading this model
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.FallenAngelDemonKnight = fallenAngelConfig;
})();
