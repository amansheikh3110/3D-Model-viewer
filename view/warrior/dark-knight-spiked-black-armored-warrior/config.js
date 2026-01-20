// Dark Knight Spiked Black Armored Warrior Model Configuration
(function() {
    'use strict';
    
    const darkKnightConfig = {
        name: 'Dark Knight Spiked Black Armored Warrior',
        path: 'Warriors/dark_knight__spiked_black_armored_warrior.glb',
        type: 'glb',
        textures: null, // GLB has embedded textures
        background: null // No custom background (uses default)
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.DarkKnightSpikedBlackArmoredWarrior = darkKnightConfig;
})();
