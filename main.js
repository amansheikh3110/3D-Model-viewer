// Scene setup
let scene, camera, renderer, controls;
let model = null;
let autoRotate = true;
let rotationSpeed = 1.0;
let modelBox = null;
let modelScale = 1;
let hotspots = [];
let isAnimating = false;
let allTextures = {};
let currentViewMode = 'normal';

// Initialize the scene
function init() {
    // Create scene
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    // Create camera
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 50);

    // Create renderer
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Add lights
    setupLights();

    // Setup controls
    setupControls();

    // Load model
    loadModel();

    // Setup UI controls
    setupUIControls();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Start animation loop
    animate();
}

// Setup lighting
function setupLights() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Main directional light
    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight1.position.set(20, 20, 20);
    directionalLight1.castShadow = true;
    scene.add(directionalLight1);

    // Secondary directional light
    const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
    directionalLight2.position.set(-20, 10, -20);
    scene.add(directionalLight2);

    // Point light for highlights
    const pointLight = new THREE.PointLight(0x4a9eff, 0.5);
    pointLight.position.set(0, 10, 30);
    scene.add(pointLight);

    // Hemisphere light for natural lighting
    const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.3);
    hemisphereLight.position.set(0, 20, 0);
    scene.add(hemisphereLight);
}

// Setup OrbitControls
function setupControls() {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 10;
    controls.maxDistance = 200;
    controls.enablePan = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 2.0 * rotationSpeed;
}

// Load 3D model
function loadModel() {
    const objLoader = new THREE.OBJLoader();
    const modelPath = 'gun-incineratorthermoelectricity-rifle/source/SK texture/final.obj';

    objLoader.load(
        modelPath,
        // onLoad callback
        (object) => {
            // Center and scale the model
            const box = new THREE.Box3().setFromObject(object);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());
            
            // Calculate scale to fit in view - increased default size
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 90 / maxDim; // Increased to 90 for much larger default size
            
            object.scale.multiplyScalar(scale);
            object.position.sub(center.multiplyScalar(scale));
            
            // Apply materials/textures if available
            applyMaterials(object);
            
            // Add to scene
            scene.add(object);
            model = object;
            
            // Set initial view mode
            updateViewMode('normal');
            
            // Store model info for hotspots
            modelBox = box;
            modelScale = scale;
            
            // Adjust camera position based on model size
            const distance = maxDim * scale * 1.5; // Closer for larger view
            camera.position.set(distance * 0.7, distance * 0.5, distance * 0.7);
            controls.target.set(0, 0, 0);
            controls.update();
            
            // Store default distance for circle visibility
            window.defaultCameraDistance = distance;
            
            // Hide loading screen and start flicker animation
            setTimeout(() => {
                document.getElementById('loading-screen').classList.add('hidden');
                startFlickerAnimation();
            }, 500);
        },
        // onProgress callback
        (xhr) => {
            if (xhr.lengthComputable) {
                const percentComplete = (xhr.loaded / xhr.total) * 100;
                console.log('Loading: ' + Math.round(percentComplete) + '%');
            }
        },
        // onError callback
        (error) => {
            console.error('Error loading model:', error);
            document.getElementById('loading-screen').innerHTML = 
                '<div class="loader"><p style="color: #ff6b6b;">Error loading model. Please check the file path.</p></div>';
        }
    );
}

// Apply materials and textures
function applyMaterials(object) {
    const textureLoader = new THREE.TextureLoader();
    const texturePath = 'gun-incineratorthermoelectricity-rifle/textures/';
    
    // Load all available textures
    allTextures = {
        set01: {
            baseColor: textureLoader.load(texturePath + '01_BaseColor.tga.png', undefined, undefined, () => {}),
            normal: textureLoader.load(texturePath + '01_Normal.tga.png', undefined, undefined, () => {}),
            roughness: textureLoader.load(texturePath + '01_Roughness.tga.png', undefined, undefined, () => {}),
            emissive: textureLoader.load(texturePath + '01_Emissive.tga.png', undefined, undefined, () => {}),
            ao: textureLoader.load(texturePath + '01_ao.tga.png', undefined, undefined, () => {}),
            height: textureLoader.load(texturePath + '01_Height.tga.png', undefined, undefined, () => {})
        },
        set02: {
            baseColor: textureLoader.load(texturePath + '02_BaseColor.tga.png', undefined, undefined, () => {}),
            normal: textureLoader.load(texturePath + '02_Normal.tga.png', undefined, undefined, () => {}),
            roughness: textureLoader.load(texturePath + '02_Roughness.tga.png', undefined, undefined, () => {}),
            metallic: textureLoader.load(texturePath + '02_Metallic.tga.png', undefined, undefined, () => {}),
            emissive: textureLoader.load(texturePath + '02_Emissive.tga.png', undefined, undefined, () => {}),
            ao: textureLoader.load(texturePath + '02_ao.tga.png', undefined, undefined, () => {}),
            height: textureLoader.load(texturePath + '02_Height.tga.png', undefined, undefined, () => {})
        }
    };
    
    // Materials will be applied when updateViewMode is called
}

// Update view mode based on selection
function updateViewMode(mode) {
    if (!model) return;
    
    currentViewMode = mode;
    const textureSet = mode === 'texture02' ? allTextures.set02 : allTextures.set01;
    
    model.traverse((child) => {
        if (child.isMesh) {
            let material;
            
            switch(mode) {
                case 'wireframe':
                    material = new THREE.MeshBasicMaterial({
                        color: 0xffffff,
                        wireframe: true
                    });
                    break;
                    
                case 'texture01':
                    material = new THREE.MeshStandardMaterial({
                        map: allTextures.set01.baseColor || null,
                        normalMap: allTextures.set01.normal || null,
                        roughnessMap: allTextures.set01.roughness || null,
                        aoMap: allTextures.set01.ao || null,
                        emissiveMap: allTextures.set01.emissive || null,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'texture02':
                    material = new THREE.MeshStandardMaterial({
                        map: allTextures.set02.baseColor || null,
                        normalMap: allTextures.set02.normal || null,
                        roughnessMap: allTextures.set02.roughness || null,
                        metalnessMap: allTextures.set02.metallic || null,
                        aoMap: allTextures.set02.ao || null,
                        emissiveMap: allTextures.set02.emissive || null,
                        metalness: 0.8,
                        roughness: 0.3,
                    });
                    break;
                    
                case 'baseColor':
                    material = new THREE.MeshStandardMaterial({
                        map: textureSet.baseColor || null,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'normalMap':
                    material = new THREE.MeshStandardMaterial({
                        map: textureSet.normal || null,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'roughness':
                    material = new THREE.MeshStandardMaterial({
                        map: textureSet.roughness || null,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'metallic':
                    const metallicTex = textureSet.metallic || allTextures.set02.metallic;
                    material = new THREE.MeshStandardMaterial({
                        map: metallicTex || null,
                        metalness: 1.0,
                        roughness: 0.1,
                    });
                    break;
                    
                case 'emissive':
                    material = new THREE.MeshStandardMaterial({
                        map: textureSet.emissive || null,
                        emissive: new THREE.Color(0xffffff),
                        emissiveIntensity: 1.0,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'ao':
                    material = new THREE.MeshStandardMaterial({
                        map: textureSet.ao || null,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'flat':
                    material = new THREE.MeshStandardMaterial({
                        map: textureSet.baseColor || null,
                        normalMap: textureSet.normal || null,
                        roughnessMap: textureSet.roughness || null,
                        flatShading: true,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
                    
                case 'normal':
                default:
                    material = new THREE.MeshStandardMaterial({
                        map: allTextures.set01.baseColor || null,
                        normalMap: allTextures.set01.normal || null,
                        roughnessMap: allTextures.set01.roughness || null,
                        metalness: 0.3,
                        roughness: 0.7,
                    });
                    break;
            }
            
            child.material = material;
            child.castShadow = true;
            child.receiveShadow = true;
        }
    });
}

// Setup hotspots for interactive navigation
function setupHotspots() {
    if (!model || !modelBox) return;
    
    const size = modelBox.getSize(new THREE.Vector3());
    const center = modelBox.getCenter(new THREE.Vector3());
    
    // Define 5 hotspot positions relative to the model
    // These are approximate positions - adjust based on your model structure
    const hotspotConfigs = [
        {
            name: 'some tip',
            position: new THREE.Vector3(center.x + size.x * 0.4, center.y + size.y * 0.3, center.z),
            cameraOffset: new THREE.Vector3(5, 3, 8),
            description: 'Front tip details'
        },
        {
            name: 'ne details',
            position: new THREE.Vector3(center.x, center.y + size.y * 0.2, center.z + size.z * 0.3),
            cameraOffset: new THREE.Vector3(0, 2, 6),
            description: 'Side details view'
        },
        {
            name: 'new textures',
            position: new THREE.Vector3(center.x - size.x * 0.3, center.y, center.z),
            cameraOffset: new THREE.Vector3(-6, 0, 8),
            description: 'Texture showcase'
        },
        {
            name: 'FPS view',
            position: new THREE.Vector3(center.x, center.y - size.y * 0.2, center.z - size.z * 0.4),
            cameraOffset: new THREE.Vector3(0, -2, 10),
            description: 'First person perspective'
        },
        {
            name: 'new change',
            position: new THREE.Vector3(center.x + size.x * 0.2, center.y - size.y * 0.3, center.z),
            cameraOffset: new THREE.Vector3(4, -4, 7),
            description: 'Latest modifications'
        }
    ];
    
    // Scale positions by model scale
    hotspotConfigs.forEach(config => {
        config.position.multiplyScalar(modelScale);
    });
    
    // Create hotspot buttons
    const hotspotsContainer = document.querySelector('.hotspots-list');
    if (!hotspotsContainer) return;
    
    hotspotConfigs.forEach((config, index) => {
        const button = document.createElement('button');
        button.className = 'hotspot-btn';
        button.textContent = config.name;
        button.dataset.index = index;
        button.title = config.description;
        
        button.addEventListener('click', () => {
            // Remove active class from all buttons
            document.querySelectorAll('.hotspot-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            // Add active class to clicked button
            button.classList.add('active');
            navigateToHotspot(config);
        });
        
        hotspotsContainer.appendChild(button);
        hotspots.push(config);
    });
}

// Navigate to hotspot with smooth animation
function navigateToHotspot(config) {
    if (isAnimating || !model) return;
    
    isAnimating = true;
    controls.autoRotate = false;
    autoRotate = false;
    document.getElementById('autoRotate').checked = false;
    
    const targetPosition = config.position.clone();
    const cameraTarget = targetPosition.clone().add(config.cameraOffset.clone().multiplyScalar(modelScale));
    
    const startPosition = camera.position.clone();
    const startTarget = controls.target.clone();
    const endTarget = targetPosition;
    
    const duration = 1500; // 1.5 seconds
    const startTime = Date.now();
    
    function animate() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function for smooth animation
        const ease = (t) => t * t * (3 - 2 * t);
        const easedProgress = ease(progress);
        
        // Interpolate camera position
        camera.position.lerpVectors(startPosition, cameraTarget, easedProgress);
        
        // Interpolate controls target
        controls.target.lerpVectors(startTarget, endTarget, easedProgress);
        controls.update();
        
        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            isAnimating = false;
        }
    }
    
    animate();
}

// Setup UI controls
function setupUIControls() {
    // View modes collapsible
    const viewModesHeader = document.getElementById('viewModesHeader');
    const viewModesList = document.getElementById('viewModesList');
    
    if (viewModesHeader && viewModesList) {
        viewModesHeader.addEventListener('click', () => {
            viewModesList.classList.toggle('open');
            viewModesHeader.classList.toggle('active');
        });
    }
    
    // Auto rotate checkbox
    const autoRotateCheckbox = document.getElementById('autoRotate');
    autoRotateCheckbox.addEventListener('change', (e) => {
        autoRotate = e.target.checked;
        controls.autoRotate = autoRotate;
    });

    // View mode radio buttons
    const viewModeRadios = document.querySelectorAll('input[name="viewMode"]');
    viewModeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                updateViewMode(e.target.value);
            }
        });
    });

    // Rotation speed slider
    const rotationSpeedSlider = document.getElementById('rotationSpeed');
    const speedValue = document.getElementById('speedValue');
    rotationSpeedSlider.addEventListener('input', (e) => {
        rotationSpeed = parseFloat(e.target.value);
        speedValue.textContent = rotationSpeed.toFixed(1);
        controls.autoRotateSpeed = 2.0 * rotationSpeed;
    });

    // Reset view button
    const resetButton = document.getElementById('resetView');
    resetButton.addEventListener('click', () => {
        if (model && modelBox) {
            const size = modelBox.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const distance = maxDim * modelScale * 2;
            
            isAnimating = true;
            const startPos = camera.position.clone();
            const endPos = new THREE.Vector3(distance * 0.7, distance * 0.5, distance * 0.7);
            const startTarget = controls.target.clone();
            const endTarget = new THREE.Vector3(0, 0, 0);
            
            const duration = 1000;
            const startTime = Date.now();
            
            function animate() {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);
                const ease = (t) => t * t * (3 - 2 * t);
                const easedProgress = ease(progress);
                
                camera.position.lerpVectors(startPos, endPos, easedProgress);
                controls.target.lerpVectors(startTarget, endTarget, easedProgress);
                controls.update();
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    isAnimating = false;
                }
            }
            animate();
        }
    });
}

// Handle window resize
function onWindowResize() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    if (controls) {
        controls.update();
    }
    
    renderer.render(scene, camera);
}

// Flicker animation like lightbulb turning on
function startFlickerAnimation() {
    if (!model) return;
    
    const flickerTimeline = gsap.timeline();
    
    // Create a light that will flicker
    const flickerLight = new THREE.PointLight(0xffffff, 0);
    flickerLight.position.set(0, 0, 0);
    scene.add(flickerLight);
    
    // Stronger flicker pattern - quick flashes before steady light
    flickerTimeline
        .to(flickerLight, { intensity: 2.5, duration: 0.03 })
        .to(flickerLight, { intensity: 0.2, duration: 0.06 })
        .to(flickerLight, { intensity: 2.8, duration: 0.04 })
        .to(flickerLight, { intensity: 0.1, duration: 0.08 })
        .to(flickerLight, { intensity: 2.2, duration: 0.03 })
        .to(flickerLight, { intensity: 0.15, duration: 0.07 })
        .to(flickerLight, { intensity: 3.0, duration: 0.05 })
        .to(flickerLight, { intensity: 0.3, duration: 0.05 })
        .to(flickerLight, { intensity: 2.6, duration: 0.04 })
        .to(flickerLight, { intensity: 0.2, duration: 0.06 })
        .to(flickerLight, { intensity: 3.2, duration: 0.08 })
        .to(flickerLight, { intensity: 0.4, duration: 0.04 })
        .to(flickerLight, { intensity: 1.5, duration: 0.12, ease: "power2.out" });
    
    // Also flicker the ambient light more strongly
    const ambientLight = scene.children.find(child => child.type === 'AmbientLight');
    if (ambientLight) {
        gsap.to(ambientLight, {
            intensity: 1.2,
            duration: 0.2,
            yoyo: true,
            repeat: 5,
            ease: "power1.inOut",
            onComplete: () => {
                gsap.to(ambientLight, { intensity: 0.6, duration: 0.5 });
            }
        });
    }
    
    // Flicker directional lights too for stronger effect
    const directionalLights = scene.children.filter(child => child.type === 'DirectionalLight');
    directionalLights.forEach((light, index) => {
        gsap.to(light, {
            intensity: light.intensity * 1.8,
            duration: 0.15,
            yoyo: true,
            repeat: 4,
            delay: index * 0.1,
            ease: "power1.inOut",
            onComplete: () => {
                gsap.to(light, { intensity: light.intensity * 0.8, duration: 0.3 });
            }
        });
    });
    
    // Fade out flicker light after animation
    setTimeout(() => {
        gsap.to(flickerLight, {
            intensity: 0,
            duration: 0.5,
            onComplete: () => {
                scene.remove(flickerLight);
            }
        });
    }, 2000);
}


// Initialize when page loads
window.addEventListener('load', init);
