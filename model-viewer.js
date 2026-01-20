// Scene setup
let scene, camera, renderer, controls;
let model = null;
let autoRotate = true;
let rotationSpeed = 1.0;
let modelBox = null;
let modelScale = 1;
let isAnimating = false;
let currentModelTextures = {}; // Store textures for current model
let currentViewMode = 'normal'; // Default View is the initial view mode
let currentModelIndex = 0;
let modelsList = [];
let modelCategory = 'warriors'; // Default to warriors
let backgroundMusic = null; // Background music audio element
// VIDEO CODE - COMMENTED OUT (can be re-enabled later)
// let isPlayingIntroVideo = false; // Track if intro video is playing
// let pendingModelConfig = null; // Store model config while video plays

// Get category from URL parameter
const urlParams = new URLSearchParams(window.location.search);
modelCategory = urlParams.get('category') || 'warriors';

// Model configurations - Loaded from modular files organized by category and model
// Each model has its config in view/[category]/[model-name]/config.js
// All configs are aggregated in js/models/configs.js
// FALLBACK: Inline configs ensure models always work even if modules fail
const modelConfigsFallback = {
    warriors: [
        {
            name: 'Cybernet Warrior',
            path: 'Warriors/futuristic_cybernet_warrior_high_detail_sci_fi.glb',
            type: 'glb',
            textures: null,
            background: 'backgrounds/cybernet_warrior_bg.jpg'
        },
            {
                name: 'Fallen Angel Demon Knight',
                path: 'Warriors/fallen_angel_demon_knight_with_dual_wings.glb',
                type: 'glb',
                textures: null,
                background: 'backgrounds/Fallen Angel Demon Knight.jpg',
                backgroundMusic: 'bg_music/raaone_theme.mp3' // Background music for this model only
                // VIDEO CODE - COMMENTED OUT (can be re-enabled later)
                // introVideo: 'clips/Fireball_6___4k_res.mp4' // Intro video that plays when loading this model
            }
    ],
    weapons: [
        {
            name: 'Another Sword',
            path: 'Weapons/another_sword/scene.gltf',
            type: 'gltf',
            textures: 'Weapons/another_sword/textures/'
        },
        {
            name: 'Sword',
            path: 'Weapons/uploads_files_5248887_sword.fbx',
            type: 'fbx',
            textures: null
        }
    ],
    mecha: [
        {
            name: 'Behemoth',
            path: 'Mecha/behemoth_from_horizon_zero_dawn/scene.gltf',
            type: 'gltf',
            textures: 'Mecha/behemoth_from_horizon_zero_dawn/textures/'
        },
        {
            name: 'Robot',
            path: 'Mecha/robot.glb',
            type: 'glb',
            textures: null
        }
    ]
};

// Try to load from modules, fallback to inline configs
function getModelConfigs() {
    if (typeof window !== 'undefined' && window.ModelViewer && window.ModelViewer.modelConfigs) {
        const configs = window.ModelViewer.modelConfigs;
        // Check if configs are populated
        if (configs.warriors && configs.warriors.length > 0) {
            return configs;
        }
    }
    return null;
}

// Load configs - prefer modules, use fallback if needed
let modelConfigs = getModelConfigs();
if (!modelConfigs || !modelConfigs.warriors || modelConfigs.warriors.length === 0) {
    // Use fallback configs (always available)
    modelConfigs = modelConfigsFallback;
    console.warn('⚠ Using fallback model configs (modules not loaded or empty)');
    console.log('Fallback configs:', modelConfigs);
} else {
    console.log('✓ Loaded model configs from modules');
}

// Initialize
function init() {
    console.log('=== Initializing 3D Model Viewer ===');
    console.log('Category:', modelCategory);
    
    // Try to reload configs if they weren't ready before
    if (!modelConfigs.warriors || modelConfigs.warriors.length === 0) {
        const reloadedConfigs = getModelConfigs();
        if (reloadedConfigs && reloadedConfigs.warriors && reloadedConfigs.warriors.length > 0) {
            modelConfigs = reloadedConfigs;
            console.log('✓ Reloaded model configs from modules');
        }
    }
    
    // Verify model configs are loaded
    console.log('Model configs available:', modelConfigs);
    console.log('Warriors:', modelConfigs.warriors ? modelConfigs.warriors.length : 0);
    console.log('Weapons:', modelConfigs.weapons ? modelConfigs.weapons.length : 0);
    console.log('Mecha:', modelConfigs.mecha ? modelConfigs.mecha.length : 0);
    
    // Check if all required loaders are available
    console.log('THREE:', typeof THREE);
    console.log('OBJLoader:', typeof THREE.OBJLoader);
    console.log('GLTFLoader:', typeof THREE.GLTFLoader);
    console.log('FBXLoader:', typeof THREE.FBXLoader);
    console.log('OrbitControls:', typeof THREE.OrbitControls);
    
    // Get models for current category
    modelsList = modelConfigs[modelCategory] || modelConfigs.warriors || [];
    currentModelIndex = 0;
    
    console.log('Selected category models:', modelsList);
    console.log('Total models in category:', modelsList.length);
    
    if (modelsList.length === 0) {
        console.error('❌ No models found for category:', modelCategory);
        console.error('Available categories:', Object.keys(modelConfigs));
        showError('No models available for category: ' + modelCategory);
        return;
    }
    
    // Update UI
    document.getElementById('total-models').textContent = modelsList.length;
    document.getElementById('current-model').textContent = currentModelIndex + 1;
    
    // Create scene
    scene = new THREE.Scene();
    // Default background (will be overridden by model-specific backgrounds)
    scene.background = new THREE.Color(0x000000);

    // Create camera
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 50);

    // Create renderer with GPU preference
    renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        powerPreference: "high-performance" // Request dedicated GPU
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    // Enhanced renderer settings for maximum quality
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3; // Optimized exposure for PBR
    renderer.antialias = true;
    renderer.useLegacyLights = false; // Use modern lighting
    renderer.physicallyCorrectLights = true; // Physically based lighting
    container.appendChild(renderer.domElement);
    
    // Detect and display GPU information
    detectGPUInfo();

    // Add lights (from core module or inline)
    // Pass scene and renderer to lighting module
    if (window.ModelViewer && window.ModelViewer.Core && window.ModelViewer.Core.setupLights) {
        window.ModelViewer.Core.setupLights(scene, renderer);
    } else {
        // Fallback to inline function if module not loaded
        setupLights();
    }

    // Setup controls
    setupControls();

    // Show loading screen
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.remove('hidden');
        loadingScreen.innerHTML = '<div class="loader"><div class="spinner"></div><p>Loading 3D Model...</p></div>';
    }
    
    // Load first model
    if (modelsList.length > 0 && modelsList[currentModelIndex]) {
        console.log('✓ Starting to load first model:', modelsList[currentModelIndex].name);
        loadModel(modelsList[currentModelIndex]);
    } else {
        console.error('❌ Cannot load model - modelsList:', modelsList, 'currentModelIndex:', currentModelIndex);
        showError('No models available for category: ' + modelCategory);
    }

    // Setup UI controls
    setupUIControls();

    // Setup navigation
    setupNavigation();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Start animation loop
    animate();
}

// Detect GPU information and display it
function detectGPUInfo() {
    try {
        const canvas = renderer.domElement;
        const gl = canvas.getContext('webgl') || canvas.getContext('webgl2');
        
        if (!gl) {
            console.warn('⚠ WebGL not available');
            updateGPUInfo('WebGL not available', 'Unknown', false);
            return;
        }
        
        // Get GPU information
        const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
        let gpuName = 'Unknown GPU';
        let gpuVendor = 'Unknown Vendor';
        let isDedicatedGPU = false;
        
        if (debugInfo) {
            gpuVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL);
            gpuName = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
            
            // Try to detect if it's a dedicated GPU
            // Dedicated GPUs usually have names like "NVIDIA", "AMD", "Radeon", "GeForce", etc.
            const gpuNameLower = gpuName.toLowerCase();
            const gpuVendorLower = gpuVendor.toLowerCase();
            
            // Check for integrated graphics indicators
            const integratedIndicators = [
                'intel', 'integrated', 'hd graphics', 'uhd graphics', 
                'iris', 'vega', 'radeon graphics', 'microsoft basic'
            ];
            
            const dedicatedIndicators = [
                'nvidia', 'geforce', 'rtx', 'gtx', 'quadro', 'tesla',
                'amd', 'radeon rx', 'radeon pro', 'firepro',
                'radeon vii', 'radeon vega', 'radeon navi'
            ];
            
            // Check if it's likely integrated
            const isIntegrated = integratedIndicators.some(indicator => 
                gpuNameLower.includes(indicator) || gpuVendorLower.includes(indicator)
            );
            
            // Check if it's likely dedicated
            const isDedicated = dedicatedIndicators.some(indicator => 
                gpuNameLower.includes(indicator) || gpuVendorLower.includes(indicator)
            );
            
            isDedicatedGPU = isDedicated || (!isIntegrated && gpuName.length > 10);
        }
        
        // Log to console
        console.log('=== GPU Information ===');
        console.log('Vendor:', gpuVendor);
        console.log('Renderer:', gpuName);
        console.log('Power Preference Requested:', 'high-performance (dedicated GPU preferred)');
        console.log('Using GPU:', isDedicatedGPU ? '✅ Dedicated GPU (likely)' : '⚠ Integrated Graphics (likely)');
        console.log('WebGL Version:', gl.getParameter(gl.VERSION));
        console.log('Max Texture Size:', gl.getParameter(gl.MAX_TEXTURE_SIZE), 'px');
        console.log('Max Vertex Attributes:', gl.getParameter(gl.MAX_VERTEX_ATTRIBS));
        console.log('Max Viewport Dimensions:', gl.getParameter(gl.MAX_VIEWPORT_DIMS));
        console.log('Max Texture Image Units:', gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS));
        
        // Update UI
        updateGPUInfo(gpuName, gpuVendor, isDedicatedGPU);
        
    } catch (error) {
        console.error('Error detecting GPU info:', error);
        updateGPUInfo('Error detecting GPU', 'Unknown', false);
    }
}

// Update GPU info display (doesn't show it, just updates the content)
function updateGPUInfo(gpuName, vendor, isDedicated) {
    const gpuInfoElement = document.getElementById('gpu-info');
    if (gpuInfoElement) {
        const statusIcon = isDedicated ? '✅' : '⚠️';
        const statusText = isDedicated ? 'Dedicated GPU' : 'Integrated Graphics';
        gpuInfoElement.innerHTML = `
            <div class="gpu-name">${statusIcon} ${gpuName}</div>
            <div class="gpu-status">${statusText}</div>
        `;
        // Don't automatically show it - user must click the toggle button
    }
}

// Toggle GPU info display
function toggleGPUInfo() {
    const gpuInfoElement = document.getElementById('gpu-info');
    if (gpuInfoElement) {
        gpuInfoElement.classList.toggle('hidden');
    }
}

// Setup lighting for optimal PBR rendering with environment
function setupLights() {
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
    
    // scene.background = new THREE.Color(0x000000);
    // scene.background = new THREE.Color(0xffffff);
    scene.background = new THREE.Color(0x1a1a1a);
    
    // Ambient light - subtle for PBR materials
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    // Main directional light - key light (stronger for better definition)
    const directionalLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight1.position.set(40, 40, 40);
    directionalLight1.castShadow = true;
    directionalLight1.shadow.mapSize.width = 4096; // Higher resolution shadows
    directionalLight1.shadow.mapSize.height = 4096;
    directionalLight1.shadow.camera.near = 0.5;
    directionalLight1.shadow.camera.far = 500;
    directionalLight1.shadow.camera.left = -50;
    directionalLight1.shadow.camera.right = 50;
    directionalLight1.shadow.camera.top = 50;
    directionalLight1.shadow.camera.bottom = -50;
    directionalLight1.shadow.bias = -0.0001;
    directionalLight1.shadow.normalBias = 0.02;
    directionalLight1.shadow.radius = 8; // Soft shadows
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
    
    // Cleanup (if PMREMGenerator was used)
    if (typeof THREE.PMREMGenerator !== 'undefined' && envMap) {
        // PMREMGenerator already disposed in setup
    }
}

// Zoom mode state
let zoomType = 'cursor'; // 'cursor' or 'center'
let customZoomHandler = null;
let customMouseMoveHandler = null;

// Setup OrbitControls
function setupControls() {
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 5;
    controls.maxDistance = 500;
    controls.enablePan = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 2.0 * rotationSpeed;
    
    // Set initial zoom type
    setZoomType(zoomType);
}

// Set zoom type (cursor or center)
function setZoomType(type) {
    zoomType = type;
    
    if (type === 'cursor') {
        // Enable zoom to cursor
        if (controls.zoomToCursor !== undefined) {
            controls.zoomToCursor = true;
            controls.enableZoom = true; // Re-enable zoom
        } else {
            // Fallback: Implement custom zoom-to-cursor
            // Clean up old handlers if they exist
            if (customZoomHandler || customMouseMoveHandler) {
                const canvas = renderer.domElement;
                if (customZoomHandler) {
                    canvas.removeEventListener('wheel', customZoomHandler);
                }
                if (customMouseMoveHandler) {
                    canvas.removeEventListener('mousemove', customMouseMoveHandler);
                }
            }
            const handlers = implementZoomToCursor();
            customZoomHandler = handlers.wheelHandler;
            customMouseMoveHandler = handlers.mouseMoveHandler;
        }
    } else {
        // Enable center zoom (default OrbitControls behavior)
        if (controls.zoomToCursor !== undefined) {
            controls.zoomToCursor = false;
        }
        controls.enableZoom = true; // Enable default zoom
        
        // Remove custom zoom handlers if they exist
        if (customZoomHandler || customMouseMoveHandler) {
            const canvas = renderer.domElement;
            if (customZoomHandler) {
                canvas.removeEventListener('wheel', customZoomHandler);
                customZoomHandler = null;
            }
            if (customMouseMoveHandler) {
                canvas.removeEventListener('mousemove', customMouseMoveHandler);
                customMouseMoveHandler = null;
            }
        }
    }
    
    console.log('Zoom type set to:', type);
}

// Custom zoom-to-cursor implementation for OrbitControls r140
function implementZoomToCursor() {
    const canvas = renderer.domElement;
    let mouseX = 0;
    let mouseY = 0;
    
    // Track mouse position on canvas
    const mouseMoveHandler = (event) => {
        const rect = canvas.getBoundingClientRect();
        mouseX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };
    canvas.addEventListener('mousemove', mouseMoveHandler);
    
    // Disable default zoom and implement custom zoom-to-cursor
    controls.enableZoom = false; // Disable default zoom
    
    // Custom wheel handler for zoom-to-cursor
    const wheelHandler = (event) => {
        event.preventDefault();
        event.stopPropagation();
        
        const delta = event.deltaY;
        if (Math.abs(delta) < 0.1) return;
        
        // Get current distance from camera to target
        const distance = camera.position.distanceTo(controls.target);
        
        // Calculate zoom factor (smooth zoom)
        const zoomSpeed = 0.1;
        const zoomFactor = delta > 0 ? (1 + zoomSpeed) : (1 - zoomSpeed);
        const newDistance = distance * zoomFactor;
        
        // Clamp to min/max distance
        const clampedDistance = Math.max(controls.minDistance, Math.min(controls.maxDistance, newDistance));
        
        if (Math.abs(clampedDistance - distance) < 0.01) return; // Already at limit
        
        // Create raycaster from camera through mouse position
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), camera);
        
        // Calculate intersection point on a plane perpendicular to camera direction
        const cameraDirection = new THREE.Vector3().subVectors(controls.target, camera.position).normalize();
        const planeNormal = cameraDirection.clone();
        const planePoint = controls.target.clone();
        
        // Create plane at target position
        const plane = new THREE.Plane();
        plane.setFromNormalAndCoplanarPoint(planeNormal, planePoint);
        
        // Find intersection
        const intersectionPoint = new THREE.Vector3();
        const hasIntersection = raycaster.ray.intersectPlane(plane, intersectionPoint);
        
        if (!hasIntersection) {
            // Fallback: project mouse position onto the target plane
            const distanceToPlane = plane.distanceToPoint(raycaster.ray.origin);
            const t = -distanceToPlane / raycaster.ray.direction.dot(planeNormal);
            intersectionPoint.copy(raycaster.ray.origin).addScaledVector(raycaster.ray.direction, t);
        }
        
        // Calculate the offset from current target to intersection point
        const targetOffset = new THREE.Vector3().subVectors(intersectionPoint, controls.target);
        
        // Calculate zoom ratio
        const zoomRatio = clampedDistance / distance;
        
        // Adjust target based on mouse position (move target towards intersection point)
        const targetAdjustment = targetOffset.multiplyScalar(1 - zoomRatio);
        controls.target.add(targetAdjustment);
        
        // Update camera position to maintain distance
        const direction = new THREE.Vector3().subVectors(controls.target, camera.position).normalize();
        camera.position.copy(controls.target).addScaledVector(direction, -clampedDistance);
        
        controls.update();
    };
    
    canvas.addEventListener('wheel', wheelHandler, { passive: false });
    
    // Return both handlers so they can be removed later
    return {
        wheelHandler: wheelHandler,
        mouseMoveHandler: mouseMoveHandler
    };
}

// Show error message
function showError(message) {
    console.error(message);
    document.getElementById('loading-screen').innerHTML = 
        '<div class="loader"><p style="color: #ff6b6b;">' + message + '</p></div>';
}

// Background music functions
function playBackgroundMusic(musicPath) {
    // Stop any existing music first
    stopBackgroundMusic();
    
    try {
        backgroundMusic = new Audio(musicPath);
        backgroundMusic.loop = true; // Loop the music
        backgroundMusic.volume = 0.5; // Set volume to 50%
        
        // Set up event listeners for play/pause state changes
        backgroundMusic.addEventListener('play', () => {
            updateMusicButtonIcon();
        });
        backgroundMusic.addEventListener('pause', () => {
            updateMusicButtonIcon();
        });
        
        // Show music control button
        const musicBtn = document.getElementById('musicControlBtn');
        if (musicBtn) {
            musicBtn.style.display = 'flex';
            updateMusicButtonIcon();
        }
        
        // Play music (may require user interaction first)
        const playPromise = backgroundMusic.play();
        
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    console.log('✓ Background music started:', musicPath);
                    updateMusicButtonIcon();
                })
                .catch(error => {
                    console.warn('⚠ Could not play background music automatically:', error);
                    console.log('💡 Music will play when user interacts with the page');
                    // Music will play on next user interaction
                });
        }
    } catch (error) {
        console.error('❌ Error creating audio element:', error);
    }
}

function stopBackgroundMusic() {
    if (backgroundMusic) {
        try {
            backgroundMusic.pause();
            backgroundMusic.currentTime = 0;
            backgroundMusic = null;
            console.log('✓ Background music stopped');
        } catch (error) {
            console.warn('⚠ Error stopping background music:', error);
            backgroundMusic = null;
        }
    }
    
    // Hide music control button
    const musicBtn = document.getElementById('musicControlBtn');
    if (musicBtn) {
        musicBtn.style.display = 'none';
    }
}

function toggleBackgroundMusic() {
    if (!backgroundMusic) {
        return;
    }
    
    if (backgroundMusic.paused) {
        const playPromise = backgroundMusic.play();
        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    console.log('✓ Music resumed');
                    updateMusicButtonIcon();
                })
                .catch(error => {
                    console.warn('⚠ Could not resume music:', error);
                });
        }
    } else {
        backgroundMusic.pause();
        console.log('⏸ Music paused');
        updateMusicButtonIcon();
    }
}

function updateMusicButtonIcon() {
    const musicIcon = document.getElementById('musicIcon');
    if (musicIcon && backgroundMusic) {
        if (backgroundMusic.paused) {
            musicIcon.textContent = '▶';
        } else {
            musicIcon.textContent = '⏸';
        }
    }
}

// VIDEO CODE - COMMENTED OUT (can be re-enabled later)
// Intro video functions
/*function playIntroVideo(videoPath, modelConfig) {
    const videoOverlay = document.getElementById('intro-video-overlay');
    const video = document.getElementById('intro-video');
    
    if (!videoOverlay || !video) {
        console.warn('⚠ Video elements not found, loading model directly');
        loadModelDirectly(modelConfig);
        return;
    }
    
    console.log('🎬 Playing intro video:', videoPath);
    isPlayingIntroVideo = true;
    pendingModelConfig = modelConfig;
    
    // Hide loading screen during video
    const loadingScreen = document.getElementById('loading-screen');
    if (loadingScreen) {
        loadingScreen.classList.add('hidden');
    }
    
    // Set video source
    video.src = videoPath;
    videoOverlay.style.display = 'flex';
    videoOverlay.style.opacity = '1';
    
    // Play video first, then start loading model after a delay
    video.play().catch(error => {
        console.error('❌ Error playing intro video:', error);
        // If video fails to play, just load the model
        hideIntroVideo();
        loadModelDirectly(modelConfig);
    });
    
    // Start loading model after video starts playing (optimized timing)
    let modelLoadStarted = false;
    const startModelLoad = () => {
        if (!modelLoadStarted) {
            modelLoadStarted = true;
            console.log('📦 Starting model load in background...');
            // Load model in background while video plays
            loadModelDirectly(modelConfig, true);
        }
    };
    
    // Start loading model when video can play through (buffered enough)
    video.addEventListener('canplaythrough', () => {
        // Wait a bit for video to be fully ready, then start model load
        setTimeout(startModelLoad, 500);
    }, { once: true });
    
    // Fallback: start loading after 1 second if canplaythrough didn't fire
    setTimeout(() => {
        if (!modelLoadStarted) {
            startModelLoad();
        }
    }, 1000);
    
    // Hide video when it ends
    video.onended = () => {
        console.log('✅ Intro video finished');
        
        // Hide video first (instant)
        hideIntroVideo();
        
        // Small delay to ensure smooth transition
        setTimeout(() => {
            // Hide loading screen if it's still showing
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
            }
            
            // Start flicker animation to reveal the model
            startFlickerAnimation();
            
            // Start background music if model has one
            if (modelConfig.backgroundMusic) {
                playBackgroundMusic(modelConfig.backgroundMusic);
            }
            
            // Clear pending config
            if (pendingModelConfig) {
                pendingModelConfig = null;
            }
            
            console.log('✅ Model revealed after video');
        }, 100);
    };
    
    // Handle video errors
    video.onerror = (error) => {
        console.error('❌ Video error:', error);
        hideIntroVideo();
        loadModelDirectly(modelConfig);
    };
}

function hideIntroVideo() {
    const videoOverlay = document.getElementById('intro-video-overlay');
    const video = document.getElementById('intro-video');
    
    if (videoOverlay && video) {
        videoOverlay.classList.add('hidden');
        video.pause();
        video.currentTime = 0;
        video.src = '';
        
        setTimeout(() => {
            videoOverlay.style.display = 'none';
            videoOverlay.classList.remove('hidden');
        }, 500);
    }
    
    isPlayingIntroVideo = false;
}*/

// Load 3D model based on type
function loadModel(modelConfig) {
    if (!modelConfig) {
        console.error('❌ loadModel called with null/undefined config');
        showError('Model configuration is missing');
        return;
    }
    
    console.log('=== Loading Model ===');
    console.log('Name:', modelConfig.name);
    console.log('Type:', modelConfig.type);
    console.log('Path:', modelConfig.path);
    console.log('Full config:', modelConfig);
    
    // VIDEO CODE - COMMENTED OUT (can be re-enabled later)
    // Check if this model has an intro video
    // if (modelConfig.introVideo && !isPlayingIntroVideo) {
    //     console.log('🎬 Model has intro video, playing it first');
    //     playIntroVideo(modelConfig.introVideo, modelConfig);
    //     return; // Exit early, video will trigger model loading
    // }
    
    // No intro video, load model directly
    loadModelDirectly(modelConfig, true);
}

// Internal function to load model (called directly or after video)
function loadModelDirectly(modelConfig, skipVideoCheck = false) {
    if (!modelConfig) {
        console.error('❌ loadModelDirectly called with null/undefined config');
        return;
    }
    
    // Stop any existing background music
    stopBackgroundMusic();
    
    // Remove previous model
    if (model) {
        scene.remove(model);
        model.traverse((child) => {
            if (child.geometry) child.geometry.dispose();
            if (child.material) {
                if (Array.isArray(child.material)) {
                    child.material.forEach(mat => disposeMaterial(mat));
                } else {
                    disposeMaterial(child.material);
                }
            }
        });
        model = null;
    }
    
    // Clear previous textures and materials
    currentModelTextures = {};
    originalMaterials.clear();
    originalMaterialsBeforeEnhancement.clear();
    
    // Reset background to default (will be overridden if model has custom background)
    scene.background = new THREE.Color(0x000000);
    
    // Load custom background if specified for this model
    if (modelConfig.background) {
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(
            modelConfig.background,
            (texture) => {
                console.log('✓ Loaded custom background for', modelConfig.name);
                // Configure texture for background
                texture.mapping = THREE.EquirectangularReflectionMapping;
                texture.colorSpace = THREE.SRGBColorSpace;
                scene.background = texture;
            },
            undefined,
            (error) => {
                console.warn('Failed to load background for', modelConfig.name, error);
                // Keep default black background on error
                scene.background = new THREE.Color(0x000000);
            }
        );
    }
    
    // Show loading screen
    // VIDEO CODE - COMMENTED OUT (can be re-enabled later)
    // if (!isPlayingIntroVideo) {
        document.getElementById('loading-screen').classList.remove('hidden');
    // }
    document.getElementById('model-name').textContent = modelConfig.name;
    
    const modelType = modelConfig.type.toLowerCase();
    
    // Check if required loaders are available
    if (modelType === 'obj' && typeof THREE.OBJLoader === 'undefined') {
        showError('OBJLoader not available. Please check CDN links.');
        return;
    }
    if ((modelType === 'gltf' || modelType === 'glb') && typeof THREE.GLTFLoader === 'undefined') {
        showError('GLTFLoader not available. Please check CDN links.');
        return;
    }
    if (modelType === 'fbx' && typeof THREE.FBXLoader === 'undefined') {
        showError('FBXLoader not available. Please check CDN links.');
        return;
    }
    
    if (modelType === 'obj') {
        loadOBJModel(modelConfig);
    } else if (modelType === 'gltf' || modelType === 'glb') {
        loadGLTFModel(modelConfig);
    } else if (modelType === 'fbx') {
        loadFBXModel(modelConfig);
    } else {
        showError('Unsupported model type: ' + modelType);
    }
}

// Load OBJ model
function loadOBJModel(modelConfig) {
    const objLoader = new THREE.OBJLoader();
    
    objLoader.load(
        modelConfig.path,
        (object) => {
            console.log('OBJ model loaded successfully');
            setupModel(object, modelConfig);
        },
        (xhr) => {
            if (xhr.lengthComputable) {
                const percentComplete = (xhr.loaded / xhr.total) * 100;
                console.log('Loading: ' + Math.round(percentComplete) + '%');
            }
        },
        (error) => {
            console.error('Error loading OBJ model:', error);
            showError('Error loading OBJ model: ' + modelConfig.name);
        }
    );
}

// Load GLTF/GLB model
function loadGLTFModel(modelConfig) {
    console.log('🔵 Starting GLTF/GLB load for:', modelConfig.path);
    
    if (!THREE.GLTFLoader) {
        console.error('❌ GLTFLoader is not available!');
        showError('GLTFLoader not loaded. Please check CDN links.');
        return;
    }
    
    const gltfLoader = new THREE.GLTFLoader();
    console.log('🔵 GLTFLoader created, starting load...');
    
    gltfLoader.load(
        modelConfig.path,
        (gltf) => {
            console.log('✅ GLTF/GLB model loaded successfully:', modelConfig.name);
            console.log('Model info:', {
                scenes: gltf.scenes.length,
                animations: gltf.animations.length,
                cameras: gltf.cameras.length
            });
            
            if (!gltf.scene) {
                console.error('❌ GLTF scene is null!');
                showError('Model loaded but scene is null: ' + modelConfig.name);
                return;
            }
            
            const object = gltf.scene;
            console.log('✅ GLTF scene extracted, setting up model...');
            
            // GLB/GLTF models have embedded materials and textures
            // Extract textures from the model for view modes
            extractGLTFTextures(gltf);
            
            setupModel(object, modelConfig);
        },
        (xhr) => {
            if (xhr.lengthComputable) {
                const percentComplete = (xhr.loaded / xhr.total) * 100;
                console.log('📊 Loading GLTF/GLB: ' + Math.round(percentComplete) + '%');
            } else {
                console.log('📊 Loading GLTF/GLB... (progress unknown)');
            }
        },
        (error) => {
            console.error('❌ Error loading GLTF/GLB model:', error);
            console.error('Model path:', modelConfig.path);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                type: error.type
            });
            showError('Error loading GLTF/GLB model: ' + modelConfig.name + '. Check console for details.');
        }
    );
}

// Extract textures from GLTF/GLB model for view modes
function extractGLTFTextures(gltf) {
    const textures = {
        baseColor: null,
        normal: null,
        roughness: null,
        metallic: null,
        emissive: null,
        ao: null
    };
    
    // Traverse the model to find materials and their textures
    gltf.scene.traverse((child) => {
        if (child.isMesh && child.material) {
            const material = Array.isArray(child.material) ? child.material[0] : child.material;
            
            if (material) {
                // Extract texture maps from material
                if (material.map && !textures.baseColor) {
                    textures.baseColor = material.map;
                    console.log('Found baseColor texture');
                }
                if (material.normalMap && !textures.normal) {
                    textures.normal = material.normalMap;
                    console.log('Found normal texture');
                }
                if (material.roughnessMap && !textures.roughness) {
                    textures.roughness = material.roughnessMap;
                    console.log('Found roughness texture');
                }
                if (material.metalnessMap && !textures.metallic) {
                    textures.metallic = material.metalnessMap;
                    console.log('Found metallic texture');
                }
                if (material.emissiveMap && !textures.emissive) {
                    textures.emissive = material.emissiveMap;
                    console.log('Found emissive texture');
                }
                if (material.aoMap && !textures.ao) {
                    textures.ao = material.aoMap;
                    console.log('Found AO texture');
                }
            }
        }
    });
    
    // Store extracted textures for view modes
    currentModelTextures = textures;
    console.log('Extracted textures from GLTF/GLB:', Object.keys(textures).filter(k => textures[k] !== null));
}

// Load FBX model
function loadFBXModel(modelConfig) {
    console.log('Attempting to load FBX model:', modelConfig.name, 'from path:', modelConfig.path);
    
    if (typeof THREE.FBXLoader === 'undefined') {
        console.error('FBXLoader is not available!');
        showError('FBXLoader not loaded. Check CDN links.');
        return;
    }
    
    const fbxLoader = new THREE.FBXLoader();
    
    fbxLoader.load(
        modelConfig.path,
        (object) => {
            console.log('FBX model loaded successfully:', modelConfig.name);
            
            // Analyze model structure for debugging
            console.log('=== FBX Model Structure Analysis ===');
            let meshCount = 0;
            let materialCount = 0;
            const meshInfo = [];
            object.traverse((child) => {
                if (child.isMesh) {
                    meshCount++;
                    const material = Array.isArray(child.material) ? child.material[0] : child.material;
                    const materialName = material ? material.name : 'No Material';
                    const meshName = child.name || 'Unnamed Mesh';
                    meshInfo.push({
                        name: meshName,
                        materialName: materialName,
                        hasMaterial: !!material,
                        hasMap: material && material.map ? true : false
                    });
                    console.log(`Mesh ${meshCount}: "${meshName}" | Material: "${materialName}" | Has Texture: ${material && material.map ? 'Yes' : 'No'}`);
                }
            });
            console.log(`Total Meshes: ${meshCount}`);
            console.log('=== End Analysis ===');
            
            setupModel(object, modelConfig);
        },
        (xhr) => {
            if (xhr.lengthComputable) {
                const percentComplete = (xhr.loaded / xhr.total) * 100;
                console.log('Loading FBX:', modelConfig.name, Math.round(percentComplete) + '%');
            }
        },
        (error) => {
            console.error('Error loading FBX model:', modelConfig.name, error);
            console.error('Full error details:', error);
            console.error('Attempted path:', modelConfig.path);
            showError('Error loading FBX model: ' + modelConfig.name + '. Check file path and console for details.');
        }
    );
}

// Setup loaded model
function setupModel(object, modelConfig) {
    try {
        console.log('Setting up model:', modelConfig.name);
        
        // Ensure the object has meshes
        let hasMeshes = false;
        object.traverse((child) => {
            if (child.isMesh) {
                hasMeshes = true;
            }
        });
        
        if (!hasMeshes) {
            throw new Error('Model contains no meshes');
        }
        
        // Center and scale the model
        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim === 0) {
            throw new Error('Model has zero dimensions');
        }
        
        // Scale to fit in view - larger scale for better visibility
        const scale = 35 / maxDim; // Optimized for better model size
        
        object.scale.multiplyScalar(scale);
        object.position.sub(center.multiplyScalar(scale));
        
        // Apply materials/textures
        // GLB/GLTF models have embedded materials, so we preserve them
        // FBX models may have embedded materials or need external textures
        let hasEmbeddedMaterials = false;
        object.traverse((child) => {
            if (child.isMesh && child.material) {
                const material = Array.isArray(child.material) ? child.material[0] : child.material;
                if (material && (material.map || material.isMeshStandardMaterial || material.isMeshPhysicalMaterial)) {
                    hasEmbeddedMaterials = true;
                }
            }
        });
        
        // For GLB/GLTF: materials are already embedded, just ensure they're configured properly
        if (modelConfig.type === 'glb' || modelConfig.type === 'gltf') {
            // GLB/GLTF models come with materials, just optimize them
            optimizeGLTFMaterials(object);
        } else if (modelConfig.textures) {
            // For FBX: Always try to preserve existing material structure first
            // Check if materials have textures already mapped (preserve UV mapping)
            let hasTexturedMaterials = false;
            object.traverse((child) => {
                if (child.isMesh && child.material) {
                    const material = Array.isArray(child.material) ? child.material[0] : child.material;
                    if (material && material.map) {
                        hasTexturedMaterials = true;
                    }
                }
            });
            
            if (hasTexturedMaterials || hasEmbeddedMaterials) {
                // Preserve existing material structure and enhance with external textures
                // This maintains proper UV mapping per mesh
                enhanceMaterialsPreservingStructure(object, modelConfig.textures);
            } else {
                // No embedded materials, apply textures (but still preserve mesh structure)
                applyMaterialsPreservingStructure(object, modelConfig.textures);
            }
        } else {
            // Apply default materials
            applyDefaultMaterials(object);
        }
        
        // Add to scene
        scene.add(object);
        model = object;
        
        // Store model info
        modelBox = box;
        modelScale = scale;
        
        // Adjust camera position for optimal viewing
        const distance = maxDim * scale * 2.5;
        camera.position.set(distance * 0.8, distance * 0.4, distance * 0.8);
        controls.target.set(0, 0, 0);
        controls.update();
        
        // Set initial view mode (Default View)
        updateViewMode('normal');
        
        // Hide loading screen and start flicker animation
        console.log('✓ Model setup complete');
        
        // VIDEO CODE - COMMENTED OUT (can be re-enabled later)
        // If video is playing, don't show model yet - wait for video to end
        // if (isPlayingIntroVideo) {
        //     console.log('⏳ Video is playing, model loaded and ready - will show when video ends');
        //     return; // Exit early, video end handler will show the model
        // }
        
        // Normal flow: show model immediately
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            if (loadingScreen) {
                loadingScreen.classList.add('hidden');
                console.log('✓ Loading screen hidden');
            }
            
            startFlickerAnimation();
            
            // Start background music if this model has one
            if (modelConfig.backgroundMusic) {
                playBackgroundMusic(modelConfig.backgroundMusic);
            }
        }, 500);
        
        console.log('Model setup complete:', modelConfig.name);
    } catch (error) {
        console.error('Error setting up model:', error);
        showError('Error setting up model: ' + error.message);
    }
}

// Apply default materials when no textures are available
function applyDefaultMaterials(object) {
    const colors = [0x8B4513, 0x2F4F4F, 0x800080, 0x008B8B, 0xB22222]; // Various colors
    let colorIndex = 0;
    
    object.traverse((child) => {
        if (child.isMesh) {
            child.material = new THREE.MeshStandardMaterial({
                color: colors[colorIndex % colors.length],
                metalness: 0.3,
                roughness: 0.7,
            });
            child.castShadow = true;
            child.receiveShadow = true;
            colorIndex++;
        }
    });
}

// Dispose material helper
function disposeMaterial(material) {
    if (!material) return;
    
    Object.keys(material).forEach(key => {
        const value = material[key];
        if (value && typeof value === 'object' && value.isTexture) {
            value.dispose();
        }
    });
    
    if (material.dispose) {
        material.dispose();
    }
}

// Apply materials preserving structure (for FBX/OBJ without embedded materials)
function applyMaterialsPreservingStructure(object, texturePath) {
    console.log('Loading textures from:', texturePath, '(preserving mesh structure)');
    
    const textureLoader = new THREE.TextureLoader();
    
    // Helper to configure texture with enhanced quality settings
    const configureTexture = (texture, isColorTexture = true) => {
        texture.flipY = false; // OBJ/FBX models typically don't need Y flip
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.format = THREE.RGBAFormat;
        
        if (isColorTexture) {
            texture.colorSpace = THREE.SRGBColorSpace;
        } else {
            texture.colorSpace = THREE.LinearSRGBColorSpace;
        }
        
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        texture.needsUpdate = true;
        return texture;
    };
    
    // Helper to try loading a texture file
    const tryLoadTexture = (filename, isColorTexture = true) => {
        return new Promise((resolve) => {
            const fullPath = texturePath + filename;
            textureLoader.load(
                fullPath,
                (texture) => {
                    console.log('✓ Loaded texture:', filename);
                    configureTexture(texture, isColorTexture);
                    resolve(texture);
                },
                undefined,
                (error) => {
                    resolve(null);
                }
            );
        });
    };
    
    // For OBJ files, we need to match textures per mesh/material
    // First, collect all meshes and their material information
    const meshData = [];
    object.traverse((child) => {
        if (child.isMesh) {
            const meshName = child.name ? child.name.toLowerCase() : '';
            const material = Array.isArray(child.material) ? child.material[0] : child.material;
            const materialName = material && material.name ? material.name.toLowerCase() : '';
            
            // Log detailed information
            console.log('Mesh found:', {
                meshName: child.name,
                materialName: material ? material.name : 'none',
                hasMap: material && material.map ? 'yes' : 'no',
                materialType: material ? material.type : 'none'
            });
            
            meshData.push({
                mesh: child,
                meshName: meshName,
                materialName: materialName,
                originalMaterial: material
            });
        }
    });
    
    console.log(`Found ${meshData.length} meshes to texture`);
    
    // Load textures per mesh - intelligent matching based on material/mesh names
    (async () => {
        // Load all available Cyber Samurai textures
        const textureSets = {};
        
        // Define all texture sets with their files
        const textureDefinitions = [
            { 
                key: 'LowSet1', 
                base: 'LowSet1_Base_Color.png', 
                normal: 'LowSet1_Normal_OpenGL.png', 
                roughness: 'LowSet1_Roughness.png', 
                metallic: 'LowSet1_Metallic.png', 
                emissive: 'LowSet1_Emissive.png',
                keywords: ['lowset1', 'set1', '1']
            },
            { 
                key: 'LowSet2', 
                base: 'LowSet2_Base_Color.png', 
                normal: 'LowSet2_Normal_OpenGL.png', 
                roughness: 'LowSet2_Roughness.png', 
                metallic: 'LowSet2_Metallic.png', 
                emissive: 'LowSet2_Emissive.png',
                keywords: ['lowset2', 'set2', '2']
            },
            { 
                key: 'LowSet3', 
                base: 'LowSet3_Base_Color.png', 
                normal: 'LowSet3_Normal_OpenGL.png', 
                roughness: 'LowSet3_Roughness.png', 
                metallic: 'LowSet3_Metallic.png',
                keywords: ['lowset3', 'set3', '3']
            },
            { 
                key: 'robe', 
                base: 'robe_vcolor.jpg', 
                normal: 'robe_normals.png',
                keywords: ['robe', 'fabric', 'cloth', 'garment']
            },
            { 
                key: 'fabric13', 
                base: 'fabric13_basecolor.jpg', 
                roughness: 'fabric13_roughnessf.jpg',
                keywords: ['fabric13']
            },
            { 
                key: 'circleknitfabric', 
                base: 'circleknitfabric_basecolor.jpg', 
                roughness: 'circleknitfabric_roughness.jpg',
                keywords: ['circleknit', 'knit']
            }
        ];
        
        // Load all texture sets
        for (const def of textureDefinitions) {
            const textures = {};
            if (def.base) textures.baseColor = await tryLoadTexture(def.base, true);
            if (def.normal) textures.normal = await tryLoadTexture(def.normal, false);
            if (def.roughness) textures.roughness = await tryLoadTexture(def.roughness, false);
            if (def.metallic) textures.metallic = await tryLoadTexture(def.metallic, false);
            if (def.emissive) textures.emissive = await tryLoadTexture(def.emissive, true);
            textureSets[def.key] = { textures, keywords: def.keywords };
        }
        
        console.log('Loaded texture sets:', Object.keys(textureSets));
        
        // Function to find best matching texture set
        const findTextureSet = (meshName, materialName) => {
            const searchText = (meshName + ' ' + materialName).toLowerCase();
            
            // Try exact keyword matches first
            for (const [key, { keywords }] of Object.entries(textureSets)) {
                for (const keyword of keywords) {
                    if (searchText.includes(keyword)) {
                        console.log(`Matched "${key}" for "${meshName || materialName}" using keyword "${keyword}"`);
                        return textureSets[key].textures;
                    }
                }
            }
            
            // Try partial matches
            if (searchText.includes('robe') || searchText.includes('fabric') || searchText.includes('cloth')) {
                return textureSets.robe?.textures || textureSets.fabric13?.textures || textureSets.circleknitfabric?.textures;
            }
            
            // Try number-based matching
            if (searchText.includes('1') || searchText.match(/set\s*1|lowset\s*1/i)) {
                return textureSets.LowSet1?.textures;
            }
            if (searchText.includes('2') || searchText.match(/set\s*2|lowset\s*2/i)) {
                return textureSets.LowSet2?.textures;
            }
            if (searchText.includes('3') || searchText.match(/set\s*3|lowset\s*3/i)) {
                return textureSets.LowSet3?.textures;
            }
            
            // Default fallback - use first available set
            return textureSets.LowSet1?.textures || textureSets.LowSet2?.textures || textureSets.LowSet3?.textures || {};
        };
        
        // Apply textures to each mesh
        meshData.forEach(({ mesh, meshName, materialName, originalMaterial }) => {
            const matchedTextures = findTextureSet(meshName, materialName);
            
            // Detect if this is a robe/glass-like material
            const searchText = (meshName + ' ' + materialName).toLowerCase();
            const isRobeMaterial = searchText.includes('robe') || 
                                 searchText.includes('fabric') || 
                                 searchText.includes('cloth') || 
                                 searchText.includes('glass');
            
            // Create optimized PBR material
            const material = new THREE.MeshStandardMaterial({
                color: originalMaterial && originalMaterial.color ? originalMaterial.color.clone() : new THREE.Color(0xffffff),
                map: matchedTextures?.baseColor || (originalMaterial && originalMaterial.map) || null,
                normalMap: matchedTextures?.normal || (originalMaterial && originalMaterial.normalMap) || null,
                normalScale: matchedTextures?.normal ? new THREE.Vector2(1.2, 1.2) : 
                            (originalMaterial && originalMaterial.normalScale) || new THREE.Vector2(1, 1),
                roughnessMap: matchedTextures?.roughness || (originalMaterial && originalMaterial.roughnessMap) || null,
                metalnessMap: matchedTextures?.metallic || (originalMaterial && originalMaterial.metalnessMap) || null,
                emissiveMap: matchedTextures?.emissive || (originalMaterial && originalMaterial.emissiveMap) || null,
                emissive: matchedTextures?.emissive ? new THREE.Color(0xffffff) : 
                         (originalMaterial && originalMaterial.emissive) || new THREE.Color(0x000000),
                emissiveIntensity: matchedTextures?.emissive ? 1.0 : 
                                  (originalMaterial && originalMaterial.emissiveIntensity) || 0.0,
                metalness: isRobeMaterial ? 0.2 : (matchedTextures?.metallic ? 0.8 : 0.4),
                roughness: isRobeMaterial ? 0.1 : (matchedTextures?.roughness ? 0.6 : 0.4),
                transparent: isRobeMaterial,
                opacity: isRobeMaterial ? 0.85 : (originalMaterial && originalMaterial.opacity !== undefined ? originalMaterial.opacity : 1.0),
                side: THREE.FrontSide,
                flatShading: false,
            });
            
            // Add environment map for reflections
            if (scene.environment) {
                material.envMap = scene.environment;
                material.envMapIntensity = isRobeMaterial ? 2.0 : 1.0;
            }
            
            // Store original material for Default View
            if (!originalMaterialsBeforeEnhancement.has(mesh)) {
                originalMaterialsBeforeEnhancement.set(mesh, material.clone());
            }
            
            mesh.material = material;
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            
            console.log(`✓ Textured mesh "${mesh.name || 'unnamed'}" (material: "${materialName || 'none'}")`, {
                baseColor: !!matchedTextures?.baseColor,
                normal: !!matchedTextures?.normal,
                roughness: !!matchedTextures?.roughness,
                metallic: !!matchedTextures?.metallic,
                emissive: !!matchedTextures?.emissive,
                isRobe: isRobeMaterial
            });
        });
        
        // Store first texture set globally for view modes
        currentModelTextures = textureSets.LowSet1?.textures || textureSets.LowSet2?.textures || textureSets.LowSet3?.textures || {};
        
        console.log('✅ All materials applied with intelligent texture matching');
    })();
}

// Apply materials and textures (legacy function - kept for compatibility)
function applyMaterials(object, texturePath) {
    console.log('Loading textures from:', texturePath);
    
    const textureLoader = new THREE.TextureLoader();
    const loadedTextures = {};
    
    // Helper to try loading a texture file with proper configuration
    const tryLoadTexture = (filename, isColorTexture = true) => {
        return new Promise((resolve) => {
            const fullPath = texturePath + filename;
            textureLoader.load(
                fullPath,
                (texture) => {
                    console.log('✓ Loaded texture:', filename);
                    
                    // Configure texture for best quality
                    texture.flipY = false; // FBX models typically don't need Y flip
                    texture.wrapS = THREE.ClampToEdgeWrapping;
                    texture.wrapT = THREE.ClampToEdgeWrapping;
                    
                    // Set color space - sRGB for color textures, linear for data textures
                    if (isColorTexture) {
                        texture.colorSpace = THREE.SRGBColorSpace;
                    } else {
                        texture.colorSpace = THREE.LinearSRGBColorSpace;
                    }
                    
                    // Enable mipmaps and set high-quality filtering
                    texture.generateMipmaps = true;
                    texture.minFilter = THREE.LinearMipmapLinearFilter;
                    texture.magFilter = THREE.LinearFilter;
                    
                    // Anisotropic filtering for better quality
                    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
                    
                    resolve(texture);
                },
                undefined,
                (error) => {
                    // Silently fail - texture not found
                    resolve(null);
                }
            );
        });
    };
    
    // Texture patterns based on actual file structure
    const texturePatterns = {
        baseColor: [
            // Cybernet Warrior patterns (prioritize this model)
            'Diffuse_Bake.jpg',
            // Dark Knight patterns
            'tripo_image_d442e7cc_0.jpeg', 'tripo_image_d442e7cc_2.jpeg',
            // Fallen Angel patterns
            'Sensenmonster_basecolor.jpeg',
            // Holy Angel patterns
            'angelstatue3dmodel_basecolor.jpeg',
            // Dark Samurai patterns
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_basecolor.jpeg',
            // Dragon Warrior patterns (most specific first)
            'ArmorBody_BaseColor.png', 'ArmorBodyCollar_BaseColor.png',
            'ArmorHelmetGlass_BaseColor.png', 'ArmorPaint_ExtVent_BaseColor.png',
            'DragonArmor_Sword_BaseColor.png', 'DragonHead_BaseColor.png',
            'DragonTongue_BaseColor.png', 'DragonWings_BaseColor.png',
            'DragonWings_Cloth_BaseColor.png', 'dragonArmor_eyes_Eye_BaseColor.png',
            'armor_helmet_bake_basecolor.png', 'armorpaint_bake_basecolor.png',
            'handgun_albedo.png',
            // Cyber Samurai patterns
            'LowSet1_Base_Color.png', 'LowSet2_Base_Color.png', 'LowSet3_Base_Color.png',
            'fabric13_basecolor.jpg', 'circleknitfabric_basecolor.jpg',
            // Weapon patterns
            'anothersword_baseColor.png',
            'basic steel.jpeg', 'brass.jpeg', 'wood.jpeg', 'other material.jpeg',
            'Vehicle_991_BaseColor.png',
            // Standard patterns
            '01_BaseColor.tga.png', '02_BaseColor.tga.png',
            'BaseColor.png', 'baseColor.png', 'diffuse.jpg', '_BaseColor.png'
        ],
        normal: [
            // Cybernet Warrior patterns (prioritize this model)
            'Normal_Bake.jpg',
            'Sensenmonster_normal.jpeg',
            'angelstatue3dmodel_normal.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_normal.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Normal.png', 'ArmorBodyCollar_Normal.png',
            'ArmorHelmet_Normal.png', 'ArmorHelmetGlass_Normal.png',
            'ArmorPaint_Normal.png', 'ArmorPaint_ExtVent_Normal.png',
            'DragonArmor_Sword_Normal.png', 'DragonHead_Normal.png',
            'DragonTongue_Normal.png', 'DragonWings_Normal.png',
            'DragonWings_Cloth_Normal.png', 'dragonArmor_eyes_Eye_Normal.png',
            'handgun_n.png',
            // Cyber Samurai patterns
            'LowSet1_Normal_OpenGL.png', 'LowSet2_Normal_OpenGL.png', 'LowSet3_Normal_OpenGL.png',
            'robe_normals.png', 'robe_norma1ls.jpg',
            'anothersword_normal.png',
            'brass nor.jpeg', 'wood nor.jpeg', 'other material nor.jpeg',
            'Vehicle_991_Normal.png',
            '01_Normal.tga.png', '02_Normal.tga.png',
            'Normal.png', 'normal.png', 'normal.jpg', '_Normal.png'
        ],
        roughness: [
            'tripo_image_d442e7cc-8826-40bc-af6d-b403e6a45861_Roughness.jpeg',
            'Sensenmonster_roughness.jpeg',
            'angelstatue3dmodel_roughness.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_roughness.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Roughness.png', 'ArmorBodyCollar_Roughness.png',
            'ArmorHelmet_Roughness.png', 'ArmorHelmetGlass_Roughness.png',
            'ArmorPaint_Roughness.png', 'ArmorPaint_ExtVent_Roughness.png',
            'DragonArmor_Sword_Roughness.png', 'DragonHead_Roughness.png',
            'DragonTongue_Roughness.png', 'DragonWings_Cloth_Roughness.png',
            'dragonArmor_eyes_Eye_Roughness.png', 'handgun_rough.png',
            // Cyber Samurai patterns
            'LowSet1_Roughness.png', 'LowSet2_Roughness.png', 'LowSet3_Roughness.png',
            'fabric13_roughnessf.jpg', 'circleknitfabric_roughness.jpg',
            'basic steel rough.jpeg', 'brass rough.jpeg', 'wood rough.jpeg',
            'Vehicle_991_Roughness.png',
            '01_Roughness.tga.png', '02_Roughness.tga.png',
            'Roughness.png', 'roughness.png', '_Roughness.png'
        ],
        metallic: [
            // Cybernet Warrior patterns (prioritize this model)
            'Metallic.jpg',
            'tripo_image_d442e7cc-8826-40bc-af6d-b403e6a45861_Metallic.jpeg',
            'Sensenmonster_metallic.jpeg',
            'angelstatue3dmodel_metallic.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_metallic.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Metallic.png', 'ArmorBodyCollar_Metallic.png',
            'ArmorHelmet_Metallic.png', 'ArmorHelmetGlass_Metallic.png',
            'ArmorPaint_Metallic.png', 'DragonArmor_Sword_Metallic.png',
            'DragonTongue_Metallic.png', 'DragonWings_Metallic.png',
            'handgun_metallic.png',
            // Cyber Samurai patterns
            'LowSet1_Metallic.png', 'LowSet2_Metallic.png', 'LowSet3_Metallic.png',
            'Vehicle_991_Metallic.png',
            '02_Metallic.tga.png',
            'Metallic.png', 'metallic.png', '_Metallic.png'
        ],
        emissive: [
            // Dragon Warrior patterns
            'armor_helmet_bake_emission.png', 'armorbody_bake_emission.png',
            'armorpaint_bake_emission.png', 'dragonWings_cloth_bake_emission.png',
            'dragonWings_Emissive.png', 'handgun_emit.png',
            // Cyber Samurai patterns
            'LowSet1_Emissive.png', 'LowSet2_Emissive.png',
            'anothersword_emissive.png',
            'Vehicle_991_Emissive.png',
            '01_Emissive.tga.png', '02_Emissive.tga.png',
            'Emissive.png', 'emissive.png', '_Emissive.png'
        ],
        ao: [
            '01_ao.tga.png', '02_ao.tga.png',
            'AO.png', 'ao.png', '_ao.png',
            'internal_ground_ao_texture.jpeg'
        ]
    };
    
    // Load textures sequentially with proper color space settings
    (async () => {
        for (const [type, patterns] of Object.entries(texturePatterns)) {
            for (const pattern of patterns) {
                // Color textures: baseColor, emissive
                // Data textures: normal, roughness, metallic, ao
                const isColorTexture = (type === 'baseColor' || type === 'emissive');
                const texture = await tryLoadTexture(pattern, isColorTexture);
                if (texture) {
                    loadedTextures[type] = texture;
                    break;
                }
            }
        }
        
        console.log('Loaded textures:', Object.keys(loadedTextures));
        
        // Store textures globally for view modes
        currentModelTextures = loadedTextures;
        
        // Apply materials to all meshes with optimized PBR settings
        object.traverse((child) => {
            if (child.isMesh) {
                // Determine optimal material properties based on available textures
                const hasMetallic = !!loadedTextures.metallic;
                const hasRoughness = !!loadedTextures.roughness;
                const hasNormal = !!loadedTextures.normal;
                
                // Create high-quality PBR material
                const material = new THREE.MeshStandardMaterial({
                    // Base color
                    color: 0xffffff,
                    map: loadedTextures.baseColor || null,
                    
                    // Normal mapping for surface detail
                    normalMap: loadedTextures.normal || null,
                    normalScale: hasNormal ? new THREE.Vector2(1, 1) : new THREE.Vector2(1, 1),
                    
                    // PBR properties
                    roughnessMap: loadedTextures.roughness || null,
                    metalnessMap: loadedTextures.metallic || null,
                    
                    // Emissive for glowing parts
                    emissiveMap: loadedTextures.emissive || null,
                    emissive: loadedTextures.emissive ? new THREE.Color(0xffffff) : new THREE.Color(0x000000),
                    emissiveIntensity: loadedTextures.emissive ? 1.0 : 0.0,
                    
                    // Ambient occlusion for depth
                    aoMap: loadedTextures.ao || null,
                    aoMapIntensity: loadedTextures.ao ? 1.0 : 1.0,
                    
                    // Material properties - optimized for cybernet warrior
                    metalness: hasMetallic ? 1.0 : 0.5, // Higher metalness for cybernetic look
                    roughness: hasRoughness ? 0.5 : 0.3, // Lower roughness for shiny metal
                    
                    // Additional quality settings
                    side: THREE.FrontSide,
                    flatShading: false,
                });
                
                // Configure texture channels for AO
                if (loadedTextures.ao) {
                    material.aoMap = loadedTextures.ao;
                    material.aoMapIntensity = 1.0;
                }
                
                // Store original material BEFORE any enhancements (for Default View)
                if (!originalMaterialsBeforeEnhancement.has(child)) {
                    originalMaterialsBeforeEnhancement.set(child, material.clone());
                }
                
                child.material = material;
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        
        console.log('Materials applied to model with PBR settings');
    })();
}

// Optimize GLTF/GLB materials for best quality
function optimizeGLTFMaterials(object) {
    console.log('Optimizing GLTF/GLB materials for best quality');
    
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    
    object.traverse((child) => {
        if (child.isMesh && child.material) {
            const materials = Array.isArray(child.material) ? child.material : [child.material];
            
            materials.forEach((material) => {
                if (material) {
                    // Store original material BEFORE any enhancements (for Default View)
                    if (!originalMaterialsBeforeEnhancement.has(child)) {
                        originalMaterialsBeforeEnhancement.set(child, material.clone());
                    }
                    
                    // Optimize all texture maps for maximum quality
                    const textureMaps = [
                        { prop: 'map', colorSpace: THREE.SRGBColorSpace },
                        { prop: 'normalMap', colorSpace: THREE.LinearSRGBColorSpace },
                        { prop: 'roughnessMap', colorSpace: THREE.LinearSRGBColorSpace },
                        { prop: 'metalnessMap', colorSpace: THREE.LinearSRGBColorSpace },
                        { prop: 'emissiveMap', colorSpace: THREE.SRGBColorSpace },
                        { prop: 'aoMap', colorSpace: THREE.LinearSRGBColorSpace }
                    ];
                    
                    textureMaps.forEach(({ prop, colorSpace }) => {
                        if (material[prop]) {
                            const texture = material[prop];
                            texture.colorSpace = colorSpace;
                            texture.generateMipmaps = true;
                            texture.minFilter = THREE.LinearMipmapLinearFilter;
                            texture.magFilter = THREE.LinearFilter;
                            texture.anisotropy = maxAnisotropy;
                            texture.flipY = false;
                        }
                    });
                    
                    // Also optimize transmission map if present (for glass-like materials)
                    if (material.transmissionMap) {
                        const texture = material.transmissionMap;
                        texture.colorSpace = THREE.LinearSRGBColorSpace;
                        texture.generateMipmaps = true;
                        texture.minFilter = THREE.LinearMipmapLinearFilter;
                        texture.magFilter = THREE.LinearFilter;
                        texture.anisotropy = maxAnisotropy;
                        texture.flipY = false;
                    }
                    
                    // Ensure proper material properties for PBR
                    if (material.normalMap && !material.normalScale) {
                        material.normalScale = new THREE.Vector2(1, 1);
                    }
                    
                    // Detect glass-like/robe materials (check for transmission map or material name)
                    const hasTransmission = material.transmissionMap !== undefined || 
                                          (material.transmission !== undefined && material.transmission > 0);
                    const isRobeMaterial = hasTransmission || 
                                         (child.name && (child.name.toLowerCase().includes('robe') || 
                                                        child.name.toLowerCase().includes('fabric') ||
                                                        child.name.toLowerCase().includes('cloth'))) ||
                                         (material.name && material.name.toLowerCase().includes('robe'));
                    
                    // Optimize material properties for best visual quality
                    if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
                        // Ensure proper PBR values
                        if (material.metalness === undefined) material.metalness = isRobeMaterial ? 0.1 : 0.5;
                        if (material.roughness === undefined) material.roughness = isRobeMaterial ? 0.1 : 0.5;
                        
                        // For glass-like robe materials: enhance transmission and transparency
                        if (isRobeMaterial) {
                            // Upgrade to PhysicalMaterial for transmission support if available
                            if (material.isMeshStandardMaterial && hasTransmission) {
                                const physicalMaterial = new THREE.MeshPhysicalMaterial({
                                    color: material.color,
                                    map: material.map,
                                    normalMap: material.normalMap,
                                    normalScale: material.normalScale,
                                    roughnessMap: material.roughnessMap,
                                    metalnessMap: material.metalnessMap,
                                    emissiveMap: material.emissiveMap,
                                    emissive: material.emissive,
                                    emissiveIntensity: material.emissiveIntensity,
                                    aoMap: material.aoMap,
                                    aoMapIntensity: material.aoMapIntensity,
                                    transmission: material.transmission !== undefined ? material.transmission : 0.9,
                                    transmissionMap: material.transmissionMap,
                                    thickness: 0.5,
                                    roughness: 0.1,
                                    metalness: 0.1,
                                    transparent: true,
                                    opacity: 0.85,
                                    side: THREE.FrontSide
                                });
                                
                                // Replace material
                                if (Array.isArray(child.material)) {
                                    child.material = physicalMaterial;
                                } else {
                                    child.material = physicalMaterial;
                                }
                                material = physicalMaterial;
                            } else {
                                // Standard material with glass-like properties
                                material.transparent = true;
                                material.opacity = material.opacity !== undefined ? material.opacity : 0.85;
                                material.roughness = 0.1;
                                material.metalness = 0.1;
                            }
                        }
                        
                        // Add environment map for reflections (if available)
                        if (scene.environment) {
                            material.envMap = scene.environment;
                            material.envMapIntensity = isRobeMaterial ? 2.0 : 1.0; // Stronger reflections for glass
                        }
                        
                        // Enhance emissive if present
                        if (material.emissiveMap) {
                            material.emissive = material.emissive || new THREE.Color(0xffffff);
                            material.emissiveIntensity = material.emissiveIntensity || 1.2;
                        }
                        
                        // Ensure AO is properly configured
                        if (material.aoMap) {
                            material.aoMapIntensity = material.aoMapIntensity || 1.2;
                        }
                        
                        // Enhance normal map intensity for better detail
                        if (material.normalMap) {
                            material.normalScale = material.normalScale || new THREE.Vector2(1.2, 1.2);
                        }
                        
                        // Better color rendering
                        material.color = material.color || new THREE.Color(0xffffff);
                        
                        // Ensure proper side rendering
                        material.side = THREE.FrontSide;
                    }
                    
                    // Upgrade to PhysicalMaterial if possible for better quality
                    if (material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) {
                        // Keep as StandardMaterial but enhance properties
                        material.flatShading = false;
                    }
                    
                    // Update material
                    material.needsUpdate = true;
                }
                
                child.castShadow = true;
                child.receiveShadow = true;
            });
        }
    });
    
    console.log('GLTF/GLB materials optimized for maximum quality');
}

// Enhance existing materials preserving structure (for FBX with embedded materials)
function enhanceMaterialsPreservingStructure(object, texturePath) {
    console.log('Enhancing existing materials with textures from:', texturePath, '(preserving structure)');
    
    const textureLoader = new THREE.TextureLoader();
    const loadedTextures = {};
    
    // Helper to load texture with enhanced quality configuration
    const tryLoadTexture = (filename, isColorTexture = true) => {
        return new Promise((resolve) => {
            const fullPath = texturePath + filename;
            textureLoader.load(
                fullPath,
                (texture) => {
                    console.log('✓ Loaded texture for enhancement:', filename);
                    
                    // Enhanced texture configuration
                    texture.flipY = false;
                    texture.wrapS = THREE.RepeatWrapping;
                    texture.wrapT = THREE.RepeatWrapping;
                    texture.colorSpace = isColorTexture ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
                    texture.format = THREE.RGBAFormat; // Ensure full color support
                    texture.generateMipmaps = true;
                    texture.minFilter = THREE.LinearMipmapLinearFilter;
                    texture.magFilter = THREE.LinearFilter;
                    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
                    texture.needsUpdate = true;
                    resolve(texture);
                },
                undefined,
                () => resolve(null)
            );
        });
    };
    
    // Texture patterns - prioritize Fallen Angel textures
    const texturePatterns = {
        baseColor: [
            // Fallen Angel patterns (prioritize)
            'Sensenmonster_basecolor.jpeg',
            // Cybernet Warrior patterns
            'Diffuse_Bake.jpg',
            // Dark Knight patterns
            'tripo_image_d442e7cc_0.jpeg', 'tripo_image_d442e7cc_2.jpeg',
            // Holy Angel patterns
            'angelstatue3dmodel_basecolor.jpeg',
            // Dark Samurai patterns
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_basecolor.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_BaseColor.png', 'ArmorBodyCollar_BaseColor.png',
            'ArmorHelmetGlass_BaseColor.png', 'ArmorPaint_ExtVent_BaseColor.png',
            'DragonArmor_Sword_BaseColor.png', 'DragonHead_BaseColor.png',
            'DragonTongue_BaseColor.png', 'DragonWings_BaseColor.png',
            'DragonWings_Cloth_BaseColor.png', 'dragonArmor_eyes_Eye_BaseColor.png',
            'armor_helmet_bake_basecolor.png', 'armorpaint_bake_basecolor.png',
            'handgun_albedo.png',
            // Cyber Samurai patterns
            'LowSet1_Base_Color.png', 'LowSet2_Base_Color.png', 'LowSet3_Base_Color.png',
            'fabric13_basecolor.jpg', 'circleknitfabric_basecolor.jpg',
            // Weapon patterns
            'anothersword_baseColor.png',
            'basic steel.jpeg', 'brass.jpeg', 'wood.jpeg', 'other material.jpeg',
            'Vehicle_991_BaseColor.png',
            // Standard patterns
            '01_BaseColor.tga.png', '02_BaseColor.tga.png',
            'BaseColor.png', 'baseColor.png', 'diffuse.jpg', '_BaseColor.png'
        ],
        normal: [
            // Fallen Angel patterns (prioritize)
            'Sensenmonster_normal.jpeg',
            // Cybernet Warrior patterns
            'Normal_Bake.jpg',
            'angelstatue3dmodel_normal.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_normal.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Normal.png', 'ArmorBodyCollar_Normal.png',
            'ArmorHelmet_Normal.png', 'ArmorHelmetGlass_Normal.png',
            'ArmorPaint_Normal.png', 'ArmorPaint_ExtVent_Normal.png',
            'DragonArmor_Sword_Normal.png', 'DragonHead_Normal.png',
            'DragonTongue_Normal.png', 'DragonWings_Normal.png',
            'DragonWings_Cloth_Normal.png', 'dragonArmor_eyes_Eye_Normal.png',
            'handgun_n.png',
            // Cyber Samurai patterns
            'LowSet1_Normal_OpenGL.png', 'LowSet2_Normal_OpenGL.png', 'LowSet3_Normal_OpenGL.png',
            'robe_normals.png', 'robe_norma1ls.jpg',
            'anothersword_normal.png',
            'brass nor.jpeg', 'wood nor.jpeg', 'other material nor.jpeg',
            'Vehicle_991_Normal.png',
            '01_Normal.tga.png', '02_Normal.tga.png',
            'Normal.png', 'normal.png', 'normal.jpg', '_Normal.png'
        ],
        roughness: [
            // Fallen Angel patterns (prioritize)
            'Sensenmonster_roughness.jpeg',
            'tripo_image_d442e7cc-8826-40bc-af6d-b403e6a45861_Roughness.jpeg',
            'angelstatue3dmodel_roughness.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_roughness.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Roughness.png', 'ArmorBodyCollar_Roughness.png',
            'ArmorHelmet_Roughness.png', 'ArmorHelmetGlass_Roughness.png',
            'ArmorPaint_Roughness.png', 'ArmorPaint_ExtVent_Roughness.png',
            'DragonArmor_Sword_Roughness.png', 'DragonHead_Roughness.png',
            'DragonTongue_Roughness.png', 'DragonWings_Cloth_Roughness.png',
            'dragonArmor_eyes_Eye_Roughness.png', 'handgun_rough.png',
            // Cyber Samurai patterns
            'LowSet1_Roughness.png', 'LowSet2_Roughness.png', 'LowSet3_Roughness.png',
            'fabric13_roughnessf.jpg', 'circleknitfabric_roughness.jpg',
            'basic steel rough.jpeg', 'brass rough.jpeg', 'wood rough.jpeg',
            'Vehicle_991_Roughness.png',
            '01_Roughness.tga.png', '02_Roughness.tga.png',
            'Roughness.png', 'roughness.png', '_Roughness.png'
        ],
        metallic: [
            // Fallen Angel patterns (prioritize)
            'Sensenmonster_metallic.jpeg',
            // Cybernet Warrior patterns
            'Metallic.jpg',
            'tripo_image_d442e7cc-8826-40bc-af6d-b403e6a45861_Metallic.jpeg',
            'angelstatue3dmodel_metallic.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_metallic.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Metallic.png', 'ArmorBodyCollar_Metallic.png',
            'ArmorHelmet_Metallic.png', 'ArmorHelmetGlass_Metallic.png',
            'ArmorPaint_Metallic.png', 'DragonArmor_Sword_Metallic.png',
            'DragonTongue_Metallic.png', 'DragonWings_Metallic.png',
            'handgun_metallic.png',
            // Cyber Samurai patterns
            'LowSet1_Metallic.png', 'LowSet2_Metallic.png', 'LowSet3_Metallic.png',
            'Vehicle_991_Metallic.png',
            '02_Metallic.tga.png',
            'Metallic.png', 'metallic.png', '_Metallic.png'
        ],
        emissive: [
            // Dragon Warrior patterns
            'armor_helmet_bake_emission.png', 'armorbody_bake_emission.png',
            'armorpaint_bake_emission.png', 'dragonWings_cloth_bake_emission.png',
            'dragonWings_Emissive.png', 'handgun_emit.png',
            // Cyber Samurai patterns
            'LowSet1_Emissive.png', 'LowSet2_Emissive.png',
            'anothersword_emissive.png',
            'Vehicle_991_Emissive.png',
            '01_Emissive.tga.png', '02_Emissive.tga.png',
            'Emissive.png', 'emissive.png', '_Emissive.png'
        ],
        ao: [
            '01_ao.tga.png', '02_ao.tga.png',
            'AO.png', 'ao.png', '_ao.png',
            'internal_ground_ao_texture.jpeg'
        ]
    };
    
    // Load textures using pattern matching
    (async () => {
        for (const [type, patterns] of Object.entries(texturePatterns)) {
            for (const pattern of patterns) {
                const isColorTexture = (type === 'baseColor' || type === 'emissive');
                const texture = await tryLoadTexture(pattern, isColorTexture);
                if (texture) {
                    loadedTextures[type] = texture;
                    break;
                }
            }
        }
        
        console.log('Loaded textures for enhancement:', Object.keys(loadedTextures));
        
        // Store textures globally for view modes
        currentModelTextures = loadedTextures;
        
        // Enhance existing materials with loaded textures
        // CRITICAL: Preserve existing material structure and UV mapping
        object.traverse((child) => {
            if (child.isMesh && child.material) {
                const materials = Array.isArray(child.material) ? child.material : [child.material];
                
                materials.forEach((material, index) => {
                    if (material) {
                        // Store original material BEFORE enhancement (for Default View)
                        if (!originalMaterialsBeforeEnhancement.has(child)) {
                            originalMaterialsBeforeEnhancement.set(child, Array.isArray(child.material) ? child.material.map(m => m.clone()) : child.material.clone());
                        }
                        
                        // Preserve existing material type and properties
                        // Only enhance textures, don't replace the entire material
                        let enhancedMaterial = material;
                        
                        // If material is not PBR, convert it but preserve existing map
                        if (!material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) {
                            enhancedMaterial = new THREE.MeshStandardMaterial({
                                color: material.color || 0xffffff,
                                map: material.map || null, // PRESERVE existing texture
                                transparent: material.transparent || false,
                                opacity: material.opacity !== undefined ? material.opacity : 1.0
                            });
                        } else {
                            // Clone existing material to preserve all properties
                            enhancedMaterial = material.clone();
                        }
                        
                        // Enhance with external textures ONLY if they're better quality or missing
                        // If material already has a map, we can enhance it, but preserve UV structure
                        if (loadedTextures.baseColor) {
                            // Use external texture but preserve material structure
                            enhancedMaterial.map = loadedTextures.baseColor;
                        }
                        if (loadedTextures.normal) {
                            enhancedMaterial.normalMap = loadedTextures.normal;
                            enhancedMaterial.normalScale = enhancedMaterial.normalScale || new THREE.Vector2(1.2, 1.2);
                        }
                        if (loadedTextures.roughness) {
                            enhancedMaterial.roughnessMap = loadedTextures.roughness;
                        }
                        if (loadedTextures.metallic) {
                            enhancedMaterial.metalnessMap = loadedTextures.metallic;
                            enhancedMaterial.metalness = 0.8;
                        }
                        if (loadedTextures.emissive) {
                            enhancedMaterial.emissiveMap = loadedTextures.emissive;
                            enhancedMaterial.emissive = new THREE.Color(0xffffff);
                            enhancedMaterial.emissiveIntensity = 1.0;
                        }
                        if (loadedTextures.ao) {
                            enhancedMaterial.aoMap = loadedTextures.ao;
                            enhancedMaterial.aoMapIntensity = 1.0;
                        }
                        
                        // Ensure PBR properties
                        if (enhancedMaterial.metalness === undefined) enhancedMaterial.metalness = loadedTextures.metallic ? 0.8 : 0.4;
                        if (enhancedMaterial.roughness === undefined) enhancedMaterial.roughness = loadedTextures.roughness ? 0.6 : 0.4;
                        
                        // Add environment map for reflections
                        if (scene.environment) {
                            enhancedMaterial.envMap = scene.environment;
                            enhancedMaterial.envMapIntensity = 1.0;
                        }
                        
                        enhancedMaterial.needsUpdate = true;
                        
                        // Update material in array or single
                        if (Array.isArray(child.material)) {
                            child.material[index] = enhancedMaterial;
                        } else {
                            child.material = enhancedMaterial;
                        }
                    }
                });
                
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        
        console.log('Materials enhanced with additional textures (structure preserved)');
    })();
}

// Enhance existing materials with additional textures (for FBX with embedded materials) - legacy
function enhanceMaterials(object, texturePath) {
    console.log('Enhancing existing materials with textures from:', texturePath);
    
    const textureLoader = new THREE.TextureLoader();
    const loadedTextures = {};
    
    // Helper to load texture with proper configuration
    const tryLoadTexture = (filename, isColorTexture = true) => {
        return new Promise((resolve) => {
            const fullPath = texturePath + filename;
            textureLoader.load(
                fullPath,
                (texture) => {
                    console.log('✓ Loaded texture for enhancement:', filename);
                    texture.flipY = false;
                    texture.wrapS = THREE.ClampToEdgeWrapping;
                    texture.wrapT = THREE.ClampToEdgeWrapping;
                    texture.colorSpace = isColorTexture ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace;
                    texture.generateMipmaps = true;
                    texture.minFilter = THREE.LinearMipmapLinearFilter;
                    texture.magFilter = THREE.LinearFilter;
                    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
                    resolve(texture);
                },
                undefined,
                () => resolve(null)
            );
        });
    };
    
    // Use the same comprehensive texture patterns as applyMaterials
    const texturePatterns = {
        baseColor: [
            // Cybernet Warrior patterns
            'Diffuse_Bake.jpg',
            // Dark Knight patterns
            'tripo_image_d442e7cc_0.jpeg', 'tripo_image_d442e7cc_2.jpeg',
            // Fallen Angel patterns
            'Sensenmonster_basecolor.jpeg',
            // Holy Angel patterns
            'angelstatue3dmodel_basecolor.jpeg',
            // Dark Samurai patterns
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_basecolor.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_BaseColor.png', 'ArmorBodyCollar_BaseColor.png',
            'ArmorHelmetGlass_BaseColor.png', 'ArmorPaint_ExtVent_BaseColor.png',
            'DragonArmor_Sword_BaseColor.png', 'DragonHead_BaseColor.png',
            'DragonTongue_BaseColor.png', 'DragonWings_BaseColor.png',
            'DragonWings_Cloth_BaseColor.png', 'dragonArmor_eyes_Eye_BaseColor.png',
            'armor_helmet_bake_basecolor.png', 'armorpaint_bake_basecolor.png',
            'handgun_albedo.png',
            // Cyber Samurai patterns
            'LowSet1_Base_Color.png', 'LowSet2_Base_Color.png', 'LowSet3_Base_Color.png',
            'fabric13_basecolor.jpg', 'circleknitfabric_basecolor.jpg',
            // Weapon patterns
            'anothersword_baseColor.png',
            'basic steel.jpeg', 'brass.jpeg', 'wood.jpeg', 'other material.jpeg',
            'Vehicle_991_BaseColor.png',
            // Standard patterns
            '01_BaseColor.tga.png', '02_BaseColor.tga.png',
            'BaseColor.png', 'baseColor.png', 'diffuse.jpg', '_BaseColor.png'
        ],
        normal: [
            // Cybernet Warrior patterns
            'Normal_Bake.jpg',
            'Sensenmonster_normal.jpeg',
            'angelstatue3dmodel_normal.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_normal.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Normal.png', 'ArmorBodyCollar_Normal.png',
            'ArmorHelmet_Normal.png', 'ArmorHelmetGlass_Normal.png',
            'ArmorPaint_Normal.png', 'ArmorPaint_ExtVent_Normal.png',
            'DragonArmor_Sword_Normal.png', 'DragonHead_Normal.png',
            'DragonTongue_Normal.png', 'DragonWings_Normal.png',
            'DragonWings_Cloth_Normal.png', 'dragonArmor_eyes_Eye_Normal.png',
            'handgun_n.png',
            // Cyber Samurai patterns
            'LowSet1_Normal_OpenGL.png', 'LowSet2_Normal_OpenGL.png', 'LowSet3_Normal_OpenGL.png',
            'robe_normals.png', 'robe_norma1ls.jpg',
            'anothersword_normal.png',
            'brass nor.jpeg', 'wood nor.jpeg', 'other material nor.jpeg',
            'Vehicle_991_Normal.png',
            '01_Normal.tga.png', '02_Normal.tga.png',
            'Normal.png', 'normal.png', 'normal.jpg', '_Normal.png'
        ],
        roughness: [
            'tripo_image_d442e7cc-8826-40bc-af6d-b403e6a45861_Roughness.jpeg',
            'Sensenmonster_roughness.jpeg',
            'angelstatue3dmodel_roughness.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_roughness.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Roughness.png', 'ArmorBodyCollar_Roughness.png',
            'ArmorHelmet_Roughness.png', 'ArmorHelmetGlass_Roughness.png',
            'ArmorPaint_Roughness.png', 'ArmorPaint_ExtVent_Roughness.png',
            'DragonArmor_Sword_Roughness.png', 'DragonHead_Roughness.png',
            'DragonTongue_Roughness.png', 'DragonWings_Cloth_Roughness.png',
            'dragonArmor_eyes_Eye_Roughness.png', 'handgun_rough.png',
            // Cyber Samurai patterns
            'LowSet1_Roughness.png', 'LowSet2_Roughness.png', 'LowSet3_Roughness.png',
            'fabric13_roughnessf.jpg', 'circleknitfabric_roughness.jpg',
            'basic steel rough.jpeg', 'brass rough.jpeg', 'wood rough.jpeg',
            'Vehicle_991_Roughness.png',
            '01_Roughness.tga.png', '02_Roughness.tga.png',
            'Roughness.png', 'roughness.png', '_Roughness.png'
        ],
        metallic: [
            // Cybernet Warrior patterns
            'Metallic.jpg',
            'tripo_image_d442e7cc-8826-40bc-af6d-b403e6a45861_Metallic.jpeg',
            'Sensenmonster_metallic.jpeg',
            'angelstatue3dmodel_metallic.jpeg',
            'ce026d5f-482e-4036-8095-d0b4ee7bec12_metallic.jpeg',
            // Dragon Warrior patterns
            'ArmorBody_Metallic.png', 'ArmorBodyCollar_Metallic.png',
            'ArmorHelmet_Metallic.png', 'ArmorHelmetGlass_Metallic.png',
            'ArmorPaint_Metallic.png', 'DragonArmor_Sword_Metallic.png',
            'DragonTongue_Metallic.png', 'DragonWings_Metallic.png',
            'handgun_metallic.png',
            // Cyber Samurai patterns
            'LowSet1_Metallic.png', 'LowSet2_Metallic.png', 'LowSet3_Metallic.png',
            'Vehicle_991_Metallic.png',
            '02_Metallic.tga.png',
            'Metallic.png', 'metallic.png', '_Metallic.png'
        ],
        emissive: [
            // Dragon Warrior patterns
            'armor_helmet_bake_emission.png', 'armorbody_bake_emission.png',
            'armorpaint_bake_emission.png', 'dragonWings_cloth_bake_emission.png',
            'dragonWings_Emissive.png', 'handgun_emit.png',
            // Cyber Samurai patterns
            'LowSet1_Emissive.png', 'LowSet2_Emissive.png',
            'anothersword_emissive.png',
            'Vehicle_991_Emissive.png',
            '01_Emissive.tga.png', '02_Emissive.tga.png',
            'Emissive.png', 'emissive.png', '_Emissive.png'
        ],
        ao: [
            '01_ao.tga.png', '02_ao.tga.png',
            'AO.png', 'ao.png', '_ao.png',
            'internal_ground_ao_texture.jpeg'
        ]
    };
    
    // Load textures using pattern matching
    (async () => {
        for (const [type, patterns] of Object.entries(texturePatterns)) {
            for (const pattern of patterns) {
                const isColorTexture = (type === 'baseColor' || type === 'emissive');
                const texture = await tryLoadTexture(pattern, isColorTexture);
                if (texture) {
                    loadedTextures[type] = texture;
                    break;
                }
            }
        }
        
        console.log('Loaded textures for enhancement:', Object.keys(loadedTextures));
        
        // Store textures globally for view modes
        currentModelTextures = loadedTextures;
        
        // Enhance existing materials with loaded textures
        object.traverse((child) => {
            if (child.isMesh && child.material) {
                const materials = Array.isArray(child.material) ? child.material : [child.material];
                
                materials.forEach((material, index) => {
                    if (material) {
                        // Store original material BEFORE enhancement (for Default View)
                        if (!originalMaterialsBeforeEnhancement.has(child)) {
                            originalMaterialsBeforeEnhancement.set(child, Array.isArray(child.material) ? child.material.map(m => m.clone()) : child.material.clone());
                        }
                        
                        // Ensure it's a PBR material
                        if (!material.isMeshStandardMaterial && !material.isMeshPhysicalMaterial) {
                            // Convert to MeshStandardMaterial
                            const newMaterial = new THREE.MeshStandardMaterial({
                                color: material.color || 0xffffff,
                                map: material.map || null,
                                transparent: material.transparent || false,
                                opacity: material.opacity !== undefined ? material.opacity : 1.0
                            });
                            material = newMaterial;
                        }
                        
                        // Enhance with additional textures if not already present or to replace lower quality ones
                        if (loadedTextures.baseColor) {
                            material.map = loadedTextures.baseColor;
                        }
                        if (loadedTextures.normal) {
                            material.normalMap = loadedTextures.normal;
                            material.normalScale = material.normalScale || new THREE.Vector2(1, 1);
                        }
                        if (loadedTextures.roughness) {
                            material.roughnessMap = loadedTextures.roughness;
                        }
                        if (loadedTextures.metallic) {
                            material.metalnessMap = loadedTextures.metallic;
                            material.metalness = 1.0;
                        }
                        if (loadedTextures.emissive) {
                            material.emissiveMap = loadedTextures.emissive;
                            material.emissive = new THREE.Color(0xffffff);
                            material.emissiveIntensity = 1.0;
                        }
                        if (loadedTextures.ao) {
                            material.aoMap = loadedTextures.ao;
                            material.aoMapIntensity = 1.0;
                        }
                        
                        // Ensure PBR properties
                        if (material.metalness === undefined) material.metalness = loadedTextures.metallic ? 1.0 : 0.5;
                        if (material.roughness === undefined) material.roughness = loadedTextures.roughness ? 0.5 : 0.3;
                        
                        // Add environment map for reflections
                        if (scene.environment) {
                            material.envMap = scene.environment;
                            material.envMapIntensity = 1.0;
                        }
                        
                        // Optimize normal scale
                        if (material.normalMap && material.normalScale) {
                            material.normalScale = new THREE.Vector2(1.2, 1.2);
                        }
                        
                        material.needsUpdate = true;
                        
                        // Update material in array or single
                        if (Array.isArray(child.material)) {
                            child.material[index] = material;
                        } else {
                            child.material = material;
                        }
                    }
                });
                
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });
        
        console.log('Materials enhanced with additional textures');
    })();
}

// Store original materials for restoring
let originalMaterials = new Map();
let originalMaterialsBeforeEnhancement = new Map(); // Store materials before enhancement (for Default View)
let defaultViewLights = []; // Store lights added for Default View

// Add additional lights for Default View
function addDefaultViewLights() {
    // Remove existing default view lights first
    removeDefaultViewLights();
    
    // Add lights from all sides for better visibility
    const lightPositions = [
        { pos: [50, 0, 0], color: 0xffffff, intensity: 0.8 }, // Right
        { pos: [-50, 0, 0], color: 0xffffff, intensity: 0.8 }, // Left
        { pos: [0, 50, 0], color: 0xffffff, intensity: 1.0 }, // Top
        { pos: [0, -50, 0], color: 0xffffff, intensity: 0.6 }, // Bottom
        { pos: [0, 0, 50], color: 0xffffff, intensity: 0.8 }, // Front
        { pos: [0, 0, -50], color: 0xffffff, intensity: 0.8 }, // Back
        { pos: [35, 35, 35], color: 0xffffff, intensity: 0.7 }, // Top-right-front
        { pos: [-35, 35, -35], color: 0xffffff, intensity: 0.7 }, // Top-left-back
    ];
    
    lightPositions.forEach(({ pos, color, intensity }) => {
        const light = new THREE.DirectionalLight(color, intensity);
        light.position.set(pos[0], pos[1], pos[2]);
        scene.add(light);
        defaultViewLights.push(light);
    });
    
    console.log('Added default view lights for better visibility');
}

// Remove default view lights
function removeDefaultViewLights() {
    defaultViewLights.forEach(light => {
        scene.remove(light);
        if (light.dispose) light.dispose();
    });
    defaultViewLights = [];
}

// Update view mode
function updateViewMode(mode) {
    if (!model) return;
    
    // Remove default view lights if switching away from default view
    if (currentViewMode === 'normal' && mode !== 'normal') {
        removeDefaultViewLights();
    }
    
    currentViewMode = mode;
    console.log('Updating view mode to:', mode);
    
    model.traverse((child) => {
        if (child.isMesh) {
            let material = child.material;
            if (!material) return;
            
            // Handle array of materials
            const materials = Array.isArray(material) ? material : [material];
            
            // Store original materials on first call
            if (!originalMaterials.has(child)) {
                originalMaterials.set(child, Array.isArray(material) ? material.map(m => m.clone()) : material.clone());
            }
            
            const originalMaterial = originalMaterials.get(child);
            const origMat = Array.isArray(originalMaterial) ? originalMaterial[0] : originalMaterial;
            
            // Create new material based on view mode
            let newMaterial;
            
            switch(mode) {
                case 'wireframe':
                    newMaterial = new THREE.MeshBasicMaterial({
                        color: 0xffffff,
                        wireframe: true,
                        side: THREE.DoubleSide
                    });
                    // Apply to all materials if array
                    if (Array.isArray(material)) {
                        child.material = newMaterial;
                    } else {
                        child.material = newMaterial;
                    }
                    break;
                    
                case 'texture01':
                    // Remove default view lights when switching to texture01
                    removeDefaultViewLights();
                    
                    // Texture Set 01: Enhanced view with current improvements + subtle brightness
                    if (origMat && (origMat.isMeshStandardMaterial || origMat.isMeshPhysicalMaterial)) {
                        // Clone original material (preserves GLB textures with enhancements)
                        newMaterial = origMat.clone();
                        
                        // Detect glass-like/transparent materials (robe, glass, etc.)
                        const meshName = child.name ? child.name.toLowerCase() : '';
                        const materialName = newMaterial.name ? newMaterial.name.toLowerCase() : '';
                        const hasTransmission = newMaterial.transmissionMap !== undefined || 
                                              (newMaterial.transmission !== undefined && newMaterial.transmission > 0);
                        const hasRobeNormal = newMaterial.normalMap && newMaterial.normalMap.image && 
                                             (newMaterial.normalMap.image.src.includes('robe') || 
                                              newMaterial.normalMap.image.src.includes('fabric'));
                        const hasRobeTexture = newMaterial.map && newMaterial.map.image && 
                                             (newMaterial.map.image.src.includes('robe') || 
                                              newMaterial.map.image.src.includes('fabric'));
                        const isGlassLike = hasTransmission ||
                                          newMaterial.transparent || 
                                          (newMaterial.opacity !== undefined && newMaterial.opacity < 1.0) ||
                                          meshName.includes('robe') || meshName.includes('glass') || 
                                          meshName.includes('fabric') || meshName.includes('cloth') ||
                                          materialName.includes('robe') || materialName.includes('glass') ||
                                          materialName.includes('fabric') || materialName.includes('cloth') ||
                                          hasRobeNormal || hasRobeTexture;
                        
                        if (isGlassLike) {
                            // Texture Set 01: Subtle glass enhancement (preserves original look with slight improvements)
                            newMaterial.transparent = true;
                            newMaterial.opacity = newMaterial.opacity !== undefined ? newMaterial.opacity : 0.9;
                            
                            // Moderate roughness for subtle glass effect
                            if (newMaterial.roughnessMap) {
                                newMaterial.roughness = Math.max((newMaterial.roughness || 0.5) * 0.4, 0.15);
                            } else {
                                newMaterial.roughness = 0.15; // Moderate roughness
                            }
                            
                            // Moderate environment map intensity
                            if (scene.environment) {
                                newMaterial.envMap = scene.environment;
                                newMaterial.envMapIntensity = 1.5; // Moderate reflections
                            }
                            
                            // Slight metalness
                            if (!newMaterial.metalnessMap) {
                                newMaterial.metalness = 0.1;
                            }
                            
                            // Keep original color - subtle enhancement only
                        } else {
                            // For non-glass materials: apply standard enhancements
                            // Lighten the base color slightly (subtle brightness boost)
                            if (newMaterial.color) {
                                const hsl = { h: 0, s: 0, l: 0 };
                                newMaterial.color.getHSL(hsl);
                                hsl.l = Math.min(hsl.l * 1.15, 1.0); // 15% lighter
                                newMaterial.color.setHSL(hsl.h, hsl.s, hsl.l);
                            }
                            
                            // Add subtle emissive boost for brightness (if no emissive map)
                            if (!newMaterial.emissiveMap) {
                                newMaterial.emissive = new THREE.Color(0x111111); // Very subtle white emissive
                                newMaterial.emissiveIntensity = 0.15; // Subtle glow
                            }
                            
                            // Enhance with environment map
                            if (scene.environment) {
                                newMaterial.envMap = scene.environment;
                                newMaterial.envMapIntensity = 1.2;
                            }
                            
                            // Enhance normal map intensity
                            if (newMaterial.normalMap) {
                                newMaterial.normalScale = new THREE.Vector2(1.2, 1.2);
                            }
                            
                            // Enhance emissive intensity (if emissive map exists)
                            if (newMaterial.emissiveMap) {
                                newMaterial.emissiveIntensity = (newMaterial.emissiveIntensity || 1.0) * 1.2;
                            }
                            
                            // Enhance AO intensity
                            if (newMaterial.aoMap) {
                                newMaterial.aoMapIntensity = 1.2;
                            }
                        }
                        
                        // Ensure all properties are set
                        newMaterial.needsUpdate = true;
                    } else {
                        // Fallback: create material with extracted textures + subtle brightness
                        const baseColor = new THREE.Color(0xffffff);
                        const hsl = { h: 0, s: 0, l: 0 };
                        baseColor.getHSL(hsl);
                        hsl.l = Math.min(hsl.l * 1.15, 1.0); // 15% lighter
                        baseColor.setHSL(hsl.h, hsl.s, hsl.l);
                        
                        newMaterial = new THREE.MeshStandardMaterial({
                            color: baseColor,
                            map: currentModelTextures.baseColor || null,
                            normalMap: currentModelTextures.normal || null,
                            normalScale: currentModelTextures.normal ? new THREE.Vector2(1.2, 1.2) : new THREE.Vector2(1, 1),
                            roughnessMap: currentModelTextures.roughness || null,
                            metalnessMap: currentModelTextures.metallic || null,
                            emissiveMap: currentModelTextures.emissive || null,
                            emissive: currentModelTextures.emissive ? new THREE.Color(0xffffff) : new THREE.Color(0x111111),
                            emissiveIntensity: currentModelTextures.emissive ? 1.2 : 0.15,
                            aoMap: currentModelTextures.ao || null,
                            aoMapIntensity: 1.2,
                            metalness: currentModelTextures.metallic ? 1.0 : 0.5,
                            roughness: currentModelTextures.roughness ? 0.5 : 0.3,
                            envMap: scene.environment || null,
                            envMapIntensity: scene.environment ? 1.2 : 0.0,
                        });
                    }
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'texture02':
                    // Remove default view lights when switching to texture02
                    removeDefaultViewLights();
                    
                    // Texture Set 02: Even MORE enhanced view (maximum quality) + subtle brightness
                    if (origMat && (origMat.isMeshStandardMaterial || origMat.isMeshPhysicalMaterial)) {
                        // Clone original material
                        newMaterial = origMat.clone();
                        
                        // Detect glass-like/transparent materials (robe, glass, etc.)
                        const meshName = child.name ? child.name.toLowerCase() : '';
                        const materialName = newMaterial.name ? newMaterial.name.toLowerCase() : '';
                        const hasTransmission = newMaterial.transmissionMap !== undefined || 
                                              (newMaterial.transmission !== undefined && newMaterial.transmission > 0);
                        const hasRobeNormal = newMaterial.normalMap && newMaterial.normalMap.image && 
                                             (newMaterial.normalMap.image.src.includes('robe') || 
                                              newMaterial.normalMap.image.src.includes('fabric'));
                        const hasRobeTexture = newMaterial.map && newMaterial.map.image && 
                                             (newMaterial.map.image.src.includes('robe') || 
                                              newMaterial.map.image.src.includes('fabric'));
                        const isGlassLike = hasTransmission ||
                                          newMaterial.transparent || 
                                          (newMaterial.opacity !== undefined && newMaterial.opacity < 1.0) ||
                                          meshName.includes('robe') || meshName.includes('glass') || 
                                          meshName.includes('fabric') || meshName.includes('cloth') ||
                                          materialName.includes('robe') || materialName.includes('glass') ||
                                          materialName.includes('fabric') || materialName.includes('cloth') ||
                                          hasRobeNormal || hasRobeTexture;
                        
                        if (isGlassLike) {
                            // For glass-like materials in Texture Set 02: Upgrade to PhysicalMaterial with transmission
                            // This creates a much more prominent glass effect
                            try {
                                // Upgrade to MeshPhysicalMaterial for transmission support
                                const physicalMaterial = new THREE.MeshPhysicalMaterial({
                                    color: newMaterial.color || new THREE.Color(0xffffff),
                                    map: newMaterial.map || null,
                                    normalMap: newMaterial.normalMap || null,
                                    normalScale: newMaterial.normalScale || new THREE.Vector2(1.2, 1.2),
                                    roughnessMap: newMaterial.roughnessMap || null,
                                    metalnessMap: newMaterial.metalnessMap || null,
                                    emissiveMap: newMaterial.emissiveMap || null,
                                    emissive: newMaterial.emissive || new THREE.Color(0x000000),
                                    emissiveIntensity: newMaterial.emissiveIntensity || 0.0,
                                    aoMap: newMaterial.aoMap || null,
                                    aoMapIntensity: newMaterial.aoMapIntensity || 1.0,
                                    
                                    // Glass/transmission properties - MAXIMUM glass effect
                                    transmission: 0.95, // Very high transmission for glass-like appearance
                                    transmissionMap: newMaterial.transmissionMap || null,
                                    thickness: 0.8, // Thickness for realistic glass
                                    thicknessMap: null,
                                    ior: 1.5, // Index of refraction for glass
                                    
                                    // Very low roughness for maximum reflectivity
                                    roughness: 0.05,
                                    metalness: 0.1,
                                    
                                    // Transparency
                                    transparent: true,
                                    opacity: 0.7, // More transparent for glass effect
                                    
                                    side: THREE.FrontSide,
                                    flatShading: false
                                });
                                
                                // Maximum environment map intensity for strongest reflections
                                if (scene.environment) {
                                    physicalMaterial.envMap = scene.environment;
                                    physicalMaterial.envMapIntensity = 3.0; // Very strong reflections
                                }
                                
                                newMaterial = physicalMaterial;
                                console.log('✓ Upgraded glass-like material to PhysicalMaterial with transmission');
                            } catch (e) {
                                // Fallback if PhysicalMaterial not available
                                console.warn('PhysicalMaterial not available, using enhanced StandardMaterial');
                                newMaterial.transparent = true;
                                newMaterial.opacity = 0.7;
                                newMaterial.roughness = 0.05;
                                newMaterial.metalness = 0.1;
                                if (scene.environment) {
                                    newMaterial.envMap = scene.environment;
                                    newMaterial.envMapIntensity = 3.0;
                                }
                            }
                        } else {
                            // For non-glass materials: apply maximum enhancements
                            // Lighten the base color slightly (subtle brightness boost)
                            if (newMaterial.color) {
                                const hsl = { h: 0, s: 0, l: 0 };
                                newMaterial.color.getHSL(hsl);
                                hsl.l = Math.min(hsl.l * 1.15, 1.0); // 15% lighter
                                newMaterial.color.setHSL(hsl.h, hsl.s, hsl.l);
                            }
                            
                            // Add subtle emissive boost for brightness (if no emissive map)
                            if (!newMaterial.emissiveMap) {
                                newMaterial.emissive = new THREE.Color(0x111111); // Very subtle white emissive
                                newMaterial.emissiveIntensity = 0.15; // Subtle glow
                            }
                            
                            // Maximum environment map intensity for stronger reflections
                            if (scene.environment) {
                                newMaterial.envMap = scene.environment;
                                newMaterial.envMapIntensity = 1.5; // Higher than texture01
                            }
                            
                            // Stronger normal map for more detail
                            if (newMaterial.normalMap) {
                                newMaterial.normalScale = new THREE.Vector2(1.5, 1.5); // Higher than texture01
                            }
                            
                            // Brighter emissive (if emissive map exists)
                            if (newMaterial.emissiveMap) {
                                newMaterial.emissiveIntensity = (newMaterial.emissiveIntensity || 1.0) * 1.5; // Higher than texture01
                            }
                            
                            // Stronger AO for more depth
                            if (newMaterial.aoMap) {
                                newMaterial.aoMapIntensity = 1.5; // Higher than texture01
                            }
                            
                            // Enhanced metalness for shinier surfaces
                            if (newMaterial.metalnessMap) {
                                newMaterial.metalness = Math.min((newMaterial.metalness || 0.5) * 1.2, 1.0);
                            }
                            
                            // Lower roughness for shinier appearance
                            if (newMaterial.roughnessMap) {
                                newMaterial.roughness = Math.max((newMaterial.roughness || 0.5) * 0.8, 0.1);
                            }
                        }
                        
                        // Ensure all properties are set
                        newMaterial.needsUpdate = true;
                    } else {
                        // Fallback: create material with maximum enhancements + subtle brightness
                        const baseColor = new THREE.Color(0xffffff);
                        const hsl = { h: 0, s: 0, l: 0 };
                        baseColor.getHSL(hsl);
                        hsl.l = Math.min(hsl.l * 1.15, 1.0); // 15% lighter
                        baseColor.setHSL(hsl.h, hsl.s, hsl.l);
                        
                        newMaterial = new THREE.MeshStandardMaterial({
                            color: baseColor,
                            map: currentModelTextures.baseColor || null,
                            normalMap: currentModelTextures.normal || null,
                            normalScale: currentModelTextures.normal ? new THREE.Vector2(1.5, 1.5) : new THREE.Vector2(1, 1),
                            roughnessMap: currentModelTextures.roughness || null,
                            metalnessMap: currentModelTextures.metallic || null,
                            emissiveMap: currentModelTextures.emissive || null,
                            emissive: currentModelTextures.emissive ? new THREE.Color(0xffffff) : new THREE.Color(0x111111),
                            emissiveIntensity: currentModelTextures.emissive ? 1.5 : 0.15,
                            aoMap: currentModelTextures.ao || null,
                            aoMapIntensity: 1.5,
                            metalness: currentModelTextures.metallic ? 1.0 : 0.6,
                            roughness: currentModelTextures.roughness ? 0.4 : 0.2,
                            envMap: scene.environment || null,
                            envMapIntensity: scene.environment ? 1.5 : 0.0,
                        });
                    }
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'baseColor':
                    // Show only base color texture
                    newMaterial = new THREE.MeshStandardMaterial({
                        map: currentModelTextures.baseColor || origMat?.map || null,
                        color: 0xffffff,
                        metalness: 0.0,
                        roughness: 0.5,
                    });
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'normalMap':
                    // Show normal map as color
                    newMaterial = new THREE.MeshStandardMaterial({
                        map: currentModelTextures.normal || origMat?.normalMap || null,
                        color: 0xffffff,
                        metalness: 0.0,
                        roughness: 1.0,
                    });
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'roughness':
                    // Show roughness map
                    newMaterial = new THREE.MeshStandardMaterial({
                        map: currentModelTextures.roughness || origMat?.roughnessMap || null,
                        color: 0xffffff,
                        metalness: 0.0,
                        roughness: 1.0,
                    });
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'metallic':
                    // Show metallic map
                    newMaterial = new THREE.MeshStandardMaterial({
                        map: currentModelTextures.metallic || origMat?.metalnessMap || null,
                        color: 0xffffff,
                        metalness: 1.0,
                        roughness: 0.1,
                    });
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'emissive':
                    // Show emissive map
                    newMaterial = new THREE.MeshStandardMaterial({
                        map: currentModelTextures.emissive || origMat?.emissiveMap || null,
                        emissive: new THREE.Color(0xffffff),
                        emissiveIntensity: 2.0,
                        color: new THREE.Color(0x000000),
                        metalness: 0.0,
                        roughness: 1.0,
                    });
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'ao':
                    // Show AO map
                    newMaterial = new THREE.MeshStandardMaterial({
                        map: currentModelTextures.ao || origMat?.aoMap || null,
                        color: 0xffffff,
                        metalness: 0.0,
                        roughness: 1.0,
                    });
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'flat':
                    // Flat shading
                    newMaterial = origMat ? origMat.clone() : new THREE.MeshStandardMaterial();
                    newMaterial.flatShading = true;
                    newMaterial.wireframe = false;
                    child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    break;
                    
                case 'normal':
                default:
                    // Default View: Original material with significantly lightened brightness + additional lighting
                    const originalBeforeEnhancement = originalMaterialsBeforeEnhancement.get(child);
                    if (originalBeforeEnhancement) {
                        // Use the material as it was before any enhancements
                        const origBefore = Array.isArray(originalBeforeEnhancement) ? originalBeforeEnhancement[0] : originalBeforeEnhancement;
                        newMaterial = origBefore.clone();
                        
                        // Significantly lighten the material while keeping textures
                        if (newMaterial.isMeshStandardMaterial || newMaterial.isMeshPhysicalMaterial) {
                            // Brighten the base color significantly (60% increase)
                            if (newMaterial.color) {
                                const hsl = { h: 0, s: 0, l: 0 };
                                newMaterial.color.getHSL(hsl);
                                hsl.l = Math.min(hsl.l * 1.6, 1.0); // Much brighter
                                newMaterial.color.setHSL(hsl.h, hsl.s, hsl.l);
                            }
                            
                            // Increase emissive for better visibility (if present)
                            if (newMaterial.emissiveMap) {
                                newMaterial.emissiveIntensity = (newMaterial.emissiveIntensity || 0) + 0.4;
                            } else {
                                // Add subtle emissive even without map for brightness
                                newMaterial.emissive = new THREE.Color(0x222222);
                                newMaterial.emissiveIntensity = 0.3;
                            }
                            
                            // Keep all original textures intact
                            // No environment map (keep it clean)
                            // Keep original normal scale
                        }
                        
                        newMaterial.needsUpdate = true;
                        child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    } else if (origMat) {
                        // Fallback: use original material with significant lightening
                        newMaterial = origMat.clone();
                        
                        // Significantly lighten the material
                        if (newMaterial.isMeshStandardMaterial || newMaterial.isMeshPhysicalMaterial) {
                            // Brighten the base color significantly
                            if (newMaterial.color) {
                                const hsl = { h: 0, s: 0, l: 0 };
                                newMaterial.color.getHSL(hsl);
                                hsl.l = Math.min(hsl.l * 1.6, 1.0); // Much brighter
                                newMaterial.color.setHSL(hsl.h, hsl.s, hsl.l);
                            }
                            
                            // Remove environment map for cleaner look
                            if (newMaterial.envMap) {
                                newMaterial.envMapIntensity = 0;
                            }
                            
                            // Keep original normal scale
                            if (newMaterial.normalMap && newMaterial.normalScale) {
                                // Keep as is (1, 1)
                            }
                            
                            // Add emissive for brightness
                            if (newMaterial.emissiveMap) {
                                newMaterial.emissiveIntensity = (newMaterial.emissiveIntensity || 0) + 0.4;
                            } else {
                                newMaterial.emissive = new THREE.Color(0x222222);
                                newMaterial.emissiveIntensity = 0.3;
                            }
                        }
                        
                        newMaterial.needsUpdate = true;
                        child.material = Array.isArray(material) ? newMaterial : newMaterial;
                    }
                    
                    // Add additional lights for Default View to illuminate from all sides
                    addDefaultViewLights();
                    break;
            }
            
            if (newMaterial) {
                newMaterial.needsUpdate = true;
            }
        }
    });
}

// Setup navigation
function setupNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const backBtn = document.getElementById('backBtn');
    
    // Hide navigation if only one model
    if (modelsList.length <= 1) {
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';
    }
    
    prevBtn.addEventListener('click', () => {
        if (isAnimating || modelsList.length <= 1) return;
        isAnimating = true;
        currentModelIndex = (currentModelIndex - 1 + modelsList.length) % modelsList.length;
        loadModel(modelsList[currentModelIndex]);
        document.getElementById('current-model').textContent = currentModelIndex + 1;
        setTimeout(() => { isAnimating = false; }, 1000);
    });
    
    nextBtn.addEventListener('click', () => {
        if (isAnimating || modelsList.length <= 1) return;
        isAnimating = true;
        currentModelIndex = (currentModelIndex + 1) % modelsList.length;
        loadModel(modelsList[currentModelIndex]);
        document.getElementById('current-model').textContent = currentModelIndex + 1;
        setTimeout(() => { isAnimating = false; }, 1000);
    });
    
    backBtn.addEventListener('click', () => {
        window.location.href = 'landing.html';
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
        if (isAnimating || modelsList.length <= 1) return;
        if (e.key === 'ArrowLeft') {
            prevBtn.click();
        } else if (e.key === 'ArrowRight') {
            nextBtn.click();
        }
    });
}

// Setup UI controls
function setupUIControls() {
    // GPU info toggle button
    const gpuToggleBtn = document.getElementById('gpuToggleBtn');
    if (gpuToggleBtn) {
        gpuToggleBtn.addEventListener('click', () => {
            toggleGPUInfo();
        });
    }
    
    // Settings panel toggle
    const settingsToggle = document.getElementById('settings-toggle');
    const controlsPanel = document.getElementById('controls-panel');
    
    if (settingsToggle && controlsPanel) {
        settingsToggle.addEventListener('click', () => {
            controlsPanel.classList.toggle('collapsed');
            
            // Add animation class for extra smoothness
            if (!controlsPanel.classList.contains('collapsed')) {
                controlsPanel.style.animation = 'expandSettings 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            } else {
                controlsPanel.style.animation = 'collapseSettings 0.4s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            }
            
            // Remove animation class after animation completes
            setTimeout(() => {
                controlsPanel.style.animation = '';
            }, 400);
        });
    }
    const viewModesHeader = document.getElementById('viewModesHeader');
    const viewModesList = document.getElementById('viewModesList');
    
    if (viewModesHeader && viewModesList) {
        viewModesHeader.addEventListener('click', () => {
            viewModesList.classList.toggle('open');
            viewModesHeader.classList.toggle('active');
        });
    }
    
    // Music control button
    const musicControlBtn = document.getElementById('musicControlBtn');
    if (musicControlBtn) {
        musicControlBtn.addEventListener('click', () => {
            toggleBackgroundMusic();
        });
    }
    
    // Zoom type selector
    const zoomTypeRadios = document.querySelectorAll('input[name="zoomType"]');
    zoomTypeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                setZoomType(e.target.value);
            }
        });
    });
    
    // Set initial zoom type based on checked radio
    const checkedZoomType = document.querySelector('input[name="zoomType"]:checked');
    if (checkedZoomType) {
        setZoomType(checkedZoomType.value);
    }
    
    const autoRotateCheckbox = document.getElementById('autoRotate');
    autoRotateCheckbox.addEventListener('change', (e) => {
        autoRotate = e.target.checked;
        controls.autoRotate = autoRotate;
    });

    const viewModeRadios = document.querySelectorAll('input[name="viewMode"]');
    viewModeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.checked) {
                updateViewMode(e.target.value);
            }
        });
    });

    const rotationSpeedSlider = document.getElementById('rotationSpeed');
    const speedValue = document.getElementById('speedValue');
    rotationSpeedSlider.addEventListener('input', (e) => {
        rotationSpeed = parseFloat(e.target.value);
        speedValue.textContent = rotationSpeed.toFixed(1);
        controls.autoRotateSpeed = 2.0 * rotationSpeed;
    });

    const resetButton = document.getElementById('resetView');
    resetButton.addEventListener('click', () => {
        if (model && modelBox) {
            const size = modelBox.getSize(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z);
            const distance = maxDim * modelScale * 3;
            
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

// Flicker animation
function startFlickerAnimation() {
    if (!model) return;
    
    const flickerTimeline = gsap.timeline();
    
    const flickerLight = new THREE.PointLight(0xffffff, 0);
    flickerLight.position.set(0, 0, 0);
    scene.add(flickerLight);
    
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
    
    const ambientLight = scene.children.find(child => child.type === 'AmbientLight');
    if (ambientLight) {
        gsap.to(ambientLight, {
            intensity: 1.2,
            duration: 0.2,
            yoyo: true,
            repeat: 5,
            ease: "power1.inOut",
            onComplete: () => {
                gsap.to(ambientLight, { intensity: 0.4, duration: 0.5 });
            }
        });
    }
    
    const directionalLights = scene.children.filter(child => child.type === 'DirectionalLight');
    directionalLights.forEach((light, index) => {
        const originalIntensity = light.intensity;
        gsap.to(light, {
            intensity: originalIntensity * 1.8,
            duration: 0.15,
            yoyo: true,
            repeat: 4,
            delay: index * 0.1,
            ease: "power1.inOut",
            onComplete: () => {
                gsap.to(light, { intensity: originalIntensity, duration: 0.3 });
            }
        });
    });
    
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