# Code Organization Structure

## Overview
The codebase has been refactored into a modular structure for better maintainability. The main `model-viewer.js` file (2377 lines) has been organized with modular configurations.

## Directory Structure

```
view/
  warrior/
    cybernet-warrior/          - Directory for Cybernet Warrior model
    fallen-angel-demon-knight/ - Directory for Fallen Angel Demon Knight model
  weapon/
    another-sword/             - Directory for Another Sword model
    sword/                      - Directory for Sword model
  mecha/
    behemoth/                   - Directory for Behemoth model
    robot/                      - Directory for Robot model

js/
  core/
    scene.js                    - Scene, camera, renderer setup
    lighting.js                 - Lighting configuration
  models/
    configs.js                  - All model configurations (aggregated)
```

## File Organization

### Model Configurations
- **Location**: `js/models/configs.js`
- **Purpose**: Centralized model configurations organized by category (warriors, weapons, mecha)
- **Usage**: Loaded before main application script

### Core Modules
- **js/core/scene.js**: Handles Three.js scene, camera, and renderer initialization
- **js/core/lighting.js**: Configures all lighting for PBR rendering

### Main Application
- **model-viewer.js**: Main orchestrator file that:
  - Uses modular configs
  - Contains model loading logic
  - Handles material/texture processing
  - Manages view modes
  - Controls UI and navigation

## Adding New Models

To add a new model:

1. Create directory: `view/[category]/[model-name]/`
2. Add model config to `js/models/configs.js` in the appropriate category array
3. Model-specific code can be added in the model's directory if needed

## Loading Order

Scripts are loaded in this order (in model-viewer.html):
1. Three.js libraries
2. `js/models/configs.js` - Model configurations
3. `js/core/scene.js` - Core scene setup
4. `js/core/lighting.js` - Lighting setup
5. `model-viewer.js` - Main application

## Notes

- All functionality remains the same
- No breaking changes
- Code is now better organized and easier to maintain
- Model configs are separated from application logic
- Future: Can extract more modules (loaders, materials, view-modes) as needed
