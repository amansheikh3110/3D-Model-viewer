# Code Refactoring Plan

## Current Structure
- `model-viewer.js` - 2377 lines (too large, needs modularization)

## New Modular Structure

### Directory Organization
```
view/
  warrior/
    cybernet-warrior/
      config.js          - Model configuration
    fallen-angel-demon-knight/
      config.js          - Model configuration
  weapon/
    another-sword/
      config.js          - Model configuration
    sword/
      config.js          - Model configuration
  mecha/
    behemoth/
      config.js          - Model configuration
    robot/
      config.js          - Model configuration

js/
  core/
    scene.js             - Scene, camera, renderer setup
    lighting.js          - Lighting configuration
  loaders/
    obj-loader.js        - OBJ model loading
    gltf-loader.js       - GLTF/GLB model loading
    fbx-loader.js        - FBX model loading
  materials/
    materials.js         - Material handling functions
    textures.js          - Texture loading and application
  view-modes/
    view-modes.js        - View mode switching logic
  ui/
    controls.js          - UI controls setup
    navigation.js        - Navigation between models
  utils/
    helpers.js           - Utility functions

js/models/
  configs.js             - Aggregated model configurations
```

## Implementation Strategy

1. ✅ Created directory structure
2. ✅ Created model config files
3. ⏳ Extract core functionality (scene, lighting)
4. ⏳ Extract loaders
5. ⏳ Extract materials
6. ⏳ Extract view modes
7. ⏳ Extract UI
8. ⏳ Update main model-viewer.js to use modules
9. ⏳ Update HTML to load modules in correct order

## Notes
- Using global namespace pattern (window.ModelViewer) for browser compatibility
- All modules maintain same functionality
- No breaking changes to website behavior
