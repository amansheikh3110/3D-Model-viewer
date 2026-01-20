// Another Sword Model Configuration
(function() {
    'use strict';
    
    const anotherSwordConfig = {
        name: 'Another Sword',
        path: 'Weapons/another_sword/scene.gltf',
        type: 'gltf',
        textures: 'Weapons/another_sword/textures/'
    };
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Models = window.ModelViewer.Models || {};
    window.ModelViewer.Models.AnotherSword = anotherSwordConfig;
})();
