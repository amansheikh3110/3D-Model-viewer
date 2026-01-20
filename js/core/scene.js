// Core scene setup and management - Global namespace pattern
(function() {
    'use strict';
    
    // Global state
    let scene, camera, renderer, controls;
    let model = null;
    let modelBox = null;
    let modelScale = 1;
    
    // Initialize scene, camera, and renderer
    function initScene() {
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x000000);

        const container = document.getElementById('canvas-container');
        const width = container.clientWidth;
        const height = container.clientHeight;
        
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(0, 0, 50);

        renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.shadowMap.autoUpdate = true;
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.3;
        renderer.antialias = true;
        renderer.powerPreference = "high-performance";
        renderer.useLegacyLights = false;
        renderer.physicallyCorrectLights = true;
        container.appendChild(renderer.domElement);
    }
    
    // Setup OrbitControls
    function setupControls() {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 5;
        controls.maxDistance = 500;
        controls.enablePan = true;
        controls.autoRotate = window.autoRotate !== undefined ? window.autoRotate : true;
        controls.autoRotateSpeed = 2.0 * (window.rotationSpeed || 1.0);
    }
    
    // Export to global namespace
    window.ModelViewer = window.ModelViewer || {};
    window.ModelViewer.Core = {
        initScene: initScene,
        setupControls: setupControls,
        getScene: () => scene,
        getCamera: () => camera,
        getRenderer: () => renderer,
        getControls: () => controls,
        getModel: () => model,
        setModel: (m) => { model = m; },
        getModelBox: () => modelBox,
        setModelBox: (box) => { modelBox = box; },
        getModelScale: () => modelScale,
        setModelScale: (scale) => { modelScale = scale; }
    };
})();
