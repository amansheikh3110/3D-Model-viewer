// RAIDEN MODEL - COMMENTED OUT
/*
// Raiden Model Configuration (Animated FBX with Full Textures)
(function() {
    'use strict';
    
    const raidenConfig = {
        name: 'Raiden',
        path: 'Warriors/Arm Stretching.fbx', // Use animated model
        type: 'fbx',
        textures: null, // Will extract from mgr_raiden_full_textures
        textureSource: 'Warriors/mgr_raiden_full_textures.glb', // Try GLB first (better quality), fallback to FBX
        textureSourceFallback: 'Warriors/mgr_raiden_full_textures.fbx', // Fallback if GLB fails
        background: null, // Use default background
        hasAnimation: true // Flag to indicate this model has animations
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.ArmStretching = raidenConfig; // Keep same key for compatibility
    window.ModelViewer.Models.Raiden = raidenConfig; // Also export as Raiden
})();
*/