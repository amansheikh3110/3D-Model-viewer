// I Am The Storm The Lightning Transformed Model Configuration
(function() {
    'use strict';
    
    const iAmTheStormConfig = {
        name: 'I Am The Storm The Lightning Transformed',
        path: 'Warriors/i_am_the_storm_the_lightning_transformed.glb',
        type: 'glb',
        textures: null, // GLB has embedded textures
        background: null // No custom background (uses default)
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.IAmTheStormTheLightningTransformed = iAmTheStormConfig;
})();
