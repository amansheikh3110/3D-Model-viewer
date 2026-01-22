// Model configurations aggregator - Collects all model configs from their respective directories
// This file runs after all individual model configs are loaded
(function() {
    'use strict';
    
    function aggregateModelConfigs() {
        const modelConfigs = {
            warriors: [],
            weapons: [],
            mecha: []
        };
        
        // Collect warrior models
        if (window.ModelViewer && window.ModelViewer.Models) {
            if (window.ModelViewer.Models.CybernetWarrior) {
                modelConfigs.warriors.push(window.ModelViewer.Models.CybernetWarrior);
                console.log('✓ Loaded Cybernet Warrior config');
            }
            if (window.ModelViewer.Models.FallenAngelDemonKnight) {
                modelConfigs.warriors.push(window.ModelViewer.Models.FallenAngelDemonKnight);
                console.log('✓ Loaded Fallen Angel Demon Knight config');
            }
            if (window.ModelViewer.Models.CyberSamurai) {
                modelConfigs.warriors.push(window.ModelViewer.Models.CyberSamurai);
                console.log('✓ Loaded Cyber Samurai config');
            }
            if (window.ModelViewer.Models.DarkKnightSpikedBlackArmoredWarrior) {
                modelConfigs.warriors.push(window.ModelViewer.Models.DarkKnightSpikedBlackArmoredWarrior);
                console.log('✓ Loaded Dark Knight Spiked Black Armored Warrior config');
            }
            if (window.ModelViewer.Models.IAmTheStormTheLightningTransformed) {
                modelConfigs.warriors.push(window.ModelViewer.Models.IAmTheStormTheLightningTransformed);
                console.log('✓ Loaded I Am The Storm The Lightning Transformed config');
            }
            // DRAGON WARRIOR MODEL - COMMENTED OUT
            /*
            // Dragon Warrior at position 5
            modelConfigs.warriors.push({
                name: 'Dragon Warrior',
                path: 'Warriors/sci-fi_character_-_dragon_warrior_futuristic.glb',
                type: 'glb',
                textures: null,
                background: null
            });
            console.log('✓ Loaded Dragon Warrior config');
            */
            // RAIDEN MODEL - COMMENTED OUT
            /*
            if (window.ModelViewer.Models.ArmStretching) {
                modelConfigs.warriors.push(window.ModelViewer.Models.ArmStretching);
                console.log('✓ Loaded Arm Stretching config');
            }
            */
            
            // Collect weapon models
            if (window.ModelViewer.Models.AnotherSword) {
                modelConfigs.weapons.push(window.ModelViewer.Models.AnotherSword);
                console.log('✓ Loaded Another Sword config');
            }
            if (window.ModelViewer.Models.Sword) {
                modelConfigs.weapons.push(window.ModelViewer.Models.Sword);
                console.log('✓ Loaded Sword config');
            }
            
            // Collect mecha models
            if (window.ModelViewer.Models.Behemoth) {
                modelConfigs.mecha.push(window.ModelViewer.Models.Behemoth);
                console.log('✓ Loaded Behemoth config');
            }
            if (window.ModelViewer.Models.Robot) {
                modelConfigs.mecha.push(window.ModelViewer.Models.Robot);
                console.log('✓ Loaded Robot config');
            }
        } else {
            console.warn('⚠ window.ModelViewer.Models not found');
        }
        
        // Export aggregated configs
        window.ModelViewer = window.ModelViewer || {};
        window.ModelViewer.modelConfigs = modelConfigs;
        
        console.log('✓ Model configs aggregated successfully');
        console.log('  Warriors:', modelConfigs.warriors.length);
        console.log('  Weapons:', modelConfigs.weapons.length);
        console.log('  Mecha:', modelConfigs.mecha.length);
    }
    
    // Aggregate immediately - scripts load synchronously so configs should be ready
    aggregateModelConfigs();
})();
