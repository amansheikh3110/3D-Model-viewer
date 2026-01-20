// Cybernet Warrior Model Configuration
(function() {
    'use strict';
    
    const cybernetWarriorConfig = {
        name: 'Cybernet Warrior',
        path: 'Warriors/futuristic_cybernet_warrior_high_detail_sci_fi.glb',
        type: 'glb',
        textures: null, // GLB has embedded textures
        background: 'backgrounds/cybernet_warrior_bg.jpg' // Custom background for this model
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.CybernetWarrior = cybernetWarriorConfig;
})();
