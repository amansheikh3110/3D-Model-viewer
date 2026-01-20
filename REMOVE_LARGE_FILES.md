# Instructions to Remove Large Files from Git

## Your .gitignore is now updated! ✅

I've updated your `.gitignore` to exclude:
- All 3D model files (*.fbx, *.obj, *.glb, *.gltf, etc.)
- Texture files (*.tga, *.tiff, etc.)
- Audio/Video files (*.mp3, *.mp4, etc.)
- Archive files (*.zip, *.rar, etc.)
- Large folders (Mecha/, Warriors/, Weapons/, backgrounds/, bg_music/, clips/)

## ⚠️ Important: Remove Already-Tracked Large Files

Since you created the repo before adding large files, some files might already be tracked. You need to remove them from Git tracking (but keep them locally).

### Step 1: Remove Large Files from Git Tracking

Run these commands in PowerShell:

```powershell
# Remove all tracked .fbx, .obj, .glb, .gltf files
git rm --cached "**/*.fbx" "**/*.obj" "**/*.glb" "**/*.gltf" 2>$null

# Remove all tracked texture files
git rm --cached "**/*.tga" "**/*.tiff" "**/*.tif" 2>$null

# Remove all tracked audio/video files
git rm --cached "**/*.mp3" "**/*.mp4" "**/*.mov" "**/*.wav" 2>$null

# Remove all tracked archive files
git rm --cached "**/*.zip" "**/*.rar" "**/*.7z" 2>$null

# Remove entire large folders (if they were tracked)
git rm -r --cached "Mecha/" 2>$null
git rm -r --cached "Warriors/" 2>$null
git rm -r --cached "Weapons/" 2>$null
git rm -r --cached "backgrounds/" 2>$null
git rm -r --cached "bg_music/" 2>$null
git rm -r --cached "clips/" 2>$null

# Remove the old gun folder if it exists
git rm -r --cached "gun-incineratorthermoelectricity-rifle/" 2>$null
```

### Step 2: Stage the .gitignore File

```powershell
git add .gitignore
```

### Step 3: Commit the Changes

```powershell
git commit -m "Remove large files from tracking and update .gitignore"
```

### Step 4: Verify What Will Be Pushed

```powershell
# Check what files are staged (will be pushed)
git status

# See what files will be tracked (should NOT include large files)
git ls-files | Select-String -Pattern "\.(fbx|obj|glb|gltf|tga|mp3|mp4|zip)$"
```

If the last command returns nothing, you're good! ✅

### Step 5: Push Your Code (Without Large Files)

```powershell
git push origin main
# or
git push origin master
```

## What Will Be Pushed ✅

- All code files: `*.js`, `*.html`, `*.css`
- Configuration files: `*.json`, `*.md`
- Folder structure: `js/`, `view/`, etc.
- `.gitignore` file

## What Will NOT Be Pushed ❌

- 3D models: `Warriors/*.glb`, `Mecha/*.fbx`, etc.
- Textures: `*.tga`, `*.png` (large ones)
- Audio: `bg_music/*.mp3`
- Videos: `clips/*.mp4`
- Backgrounds: `backgrounds/*.jpg`
- Archives: `*.zip`, `*.rar`

## Notes

- Files are removed from Git tracking but **stay on your computer**
- Your `.gitignore` will prevent them from being added again
- If you need to share large files later, consider using Git LFS (Large File Storage) or a cloud storage service
