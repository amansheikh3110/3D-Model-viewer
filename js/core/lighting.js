// Lighting setup for optimal PBR rendering - Global namespace pattern
(function() {
    'use strict';
    
    function setupLights(sceneParam, rendererParam) {
        // Get scene/renderer from parameters (passed from main file)
        const scene = sceneParam;
        const renderer = rendererParam;
        
        if (!scene) {
            console.error('❌ Cannot setup lights: scene is not available');
            return;
        }
        if (!renderer) {
            console.warn('⚠ Renderer not available, some lighting features may not work');
        }
        
        // Create environment map for reflections (if PMREMGenerator is available)
        let envMap = null;
        if (typeof THREE.PMREMGenerator !== 'undefined') {
            try {
                const pmremGenerator = new THREE.PMREMGenerator(renderer);
                pmremGenerator.compileEquirectangularShader();
                
                // Create a simple environment for reflections
                const envScene = new THREE.Scene();
                const envLight = new THREE.HemisphereLight(0xffffff, 0x888888, 1.0);
                envScene.add(envLight);
                
                // Generate environment map
                envMap = pmremGenerator.fromScene(envScene, 0.04).texture;
                scene.environment = envMap;
                pmremGenerator.dispose();
            } catch (e) {
                console.log('PMREMGenerator not available, using fallback');
            }
        }
        
        // Ambient light - subtle for PBR materials
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
        scene.add(ambientLight);

        // Main directional light - key light (stronger for better definition)
        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
        directionalLight1.position.set(40, 40, 40);
        directionalLight1.castShadow = true;
        directionalLight1.shadow.mapSize.width = 4096;
        directionalLight1.shadow.mapSize.height = 4096;
        directionalLight1.shadow.camera.near = 0.5;
        directionalLight1.shadow.camera.far = 500;
        directionalLight1.shadow.camera.left = -50;
        directionalLight1.shadow.camera.right = 50;
        directionalLight1.shadow.camera.top = 50;
        directionalLight1.shadow.camera.bottom = -50;
        directionalLight1.shadow.bias = -0.0001;
        directionalLight1.shadow.normalBias = 0.02;
        directionalLight1.shadow.radius = 8;
        scene.add(directionalLight1);

        // Secondary directional light - fill light (softer)
        const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.9);
        directionalLight2.position.set(-35, 25, -35);
        scene.add(directionalLight2);

        // Rim light for edge definition and depth
        const directionalLight3 = new THREE.DirectionalLight(0xffffff, 0.7);
        directionalLight3.position.set(-25, 15, 25);
        scene.add(directionalLight3);

        // Accent light from top for highlights
        const directionalLight4 = new THREE.DirectionalLight(0xffffff, 0.5);
        directionalLight4.position.set(0, 50, 0);
        scene.add(directionalLight4);

        // Point light for specular highlights
        const pointLight = new THREE.PointLight(0x4a9eff, 1.2, 150);
        pointLight.position.set(0, 20, 50);
        pointLight.decay = 2;
        pointLight.distance = 200;
        scene.add(pointLight);

        // Additional point light for front illumination
        const pointLight2 = new THREE.PointLight(0xffffff, 1.0, 150);
        pointLight2.position.set(0, 0, 40);
        pointLight2.decay = 2;
        pointLight2.distance = 200;
        scene.add(pointLight2);

        // Hemisphere light for natural ambient with color variation
        const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x666666, 0.8);
        hemisphereLight.position.set(0, 40, 0);
        scene.add(hemisphereLight);
    }
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Core = window.ModelViewer.Core || {};
    window.ModelViewer.Core.setupLights = setupLights;
})();
