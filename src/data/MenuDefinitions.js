export const MENU_DEFINITIONS = {
    MAIN_MENU: [
        { id: 'play', text: 'PLAY', action: 'openDifficultyMenu', style: 'default' },
        { id: 'settings', text: 'SETTINGS', action: 'openSettingsMenu', args: ['menu'], style: 'default' },
        { id: 'codex', text: 'CODEX', action: 'openSynergyCodex', style: 'default' },
        { id: 'achievements', text: 'ACHIEVEMENTS', action: 'openAchievementsMenu', args: ['menu'], style: 'default' }
    ],
    SETTINGS_MENU: {
        tabs: [
            { id: 'performance', text: 'Performance', action: 'setSettingsTab', args: ['performance'], style: 'tab' },
            { id: 'gameplay', text: 'Gameplay', action: 'setSettingsTab', args: ['gameplay'], style: 'tab' },
            { id: 'ui', text: 'UI', action: 'setSettingsTab', args: ['ui'], style: 'tab' },
            { id: 'controls', text: 'Controls', action: 'setSettingsTab', args: ['controls'], style: 'tab' },
            { id: 'audio', text: 'Audio', action: 'setSettingsTab', args: ['audio'], style: 'tab' }
        ],
        body: {
            performance: [
                {
                    id: 'particles',
                    type: 'toggle',
                    label: 'Particle Effects',
                    path: ['performance', 'particles']
                },
                {
                    id: 'projectileTrails',
                    type: 'toggle',
                    label: 'Projectile Trails',
                    path: ['performance', 'projectileTrails']
                },
                {
                    id: 'maxParticles',
                    type: 'slider',
                    label: 'Max Particles',
                    path: ['performance', 'maxParticles'],
                    min: 50,
                    max: 500,
                    step: 25
                },
                {
                    id: 'glowEffects',
                    type: 'toggle',
                    label: 'Neon Glow Effects',
                    path: ['performance', 'glowEffects']
                },
                {
                    id: 'enemyHealthBars',
                    type: 'toggle',
                    label: 'Enemy Health Bars',
                    path: ['performance', 'enemyHealthBars']
                },
                {
                    id: 'backgroundGrid',
                    type: 'toggle',
                    label: 'Background Grid',
                    path: ['performance', 'backgroundGrid']
                },
                {
                    id: 'showFps',
                    type: 'toggle',
                    label: 'Show FPS Counter',
                    path: ['performance', 'showFps']
                }
            ],
            gameplay: [
                {
                    type: 'section',
                    label: 'GENERAL'
                },
                {
                    id: 'autoFire',
                    type: 'toggle',
                    label: 'Auto-Fire',
                    path: ['gameplay', 'autoFire']
                },
                {
                    id: 'resumeCooldown',
                    type: 'toggle',
                    label: 'Cooldown after pause',
                    path: ['gameplay', 'resumeCooldown']
                },
                {
                    id: 'pauseOnBlur',
                    type: 'toggle',
                    label: 'Pause on Focus Loss',
                    path: ['gameplay', 'pauseOnBlur']
                },
                {
                    id: 'confirmWarnings',
                    type: 'toggle',
                    label: 'Confirmation Warnings',
                    path: ['gameplay', 'confirmWarnings']
                },
                {
                    id: 'doubleRightClickScrap',
                    type: 'toggle',
                    label: 'Double Right-Click to Scrap',
                    path: ['gameplay', 'doubleRightClickScrap']
                },
                {
                    id: 'aimAssistStrength',
                    type: 'slider',
                    label: 'Aim Assist Strength',
                    path: ['gameplay', 'aimAssistStrength'],
                    min: 0,
                    max: 1,
                    step: 0.1
                },
                {
                    type: 'section',
                    label: 'CAMERA'
                },
                {
                    id: 'cameraSmoothing',
                    type: 'slider',
                    label: 'Camera Smoothing',
                    path: ['gameplay', 'cameraSmoothing'],
                    min: 0,
                    max: 1,
                    step: 0.1
                },
                {
                    id: 'screenShake',
                    type: 'slider',
                    label: 'Screen Shake',
                    path: ['gameplay', 'screenShake'],
                    min: 0,
                    max: 1,
                    step: 0.1
                },
                {
                    type: 'section',
                    label: 'CURSOR'
                },
                {
                    id: 'crosshairColor',
                    type: 'swatch',
                    label: 'Cursor Color',
                    path: ['gameplay', 'crosshairColor'],
                    options: ['#000000', '#ffffff', '#00ffcc', '#ff55aa', '#55ff55', '#ffff55', '#ff5500']
                },
                {
                    id: 'cursorSize',
                    type: 'slider',
                    label: 'Cursor Size',
                    path: ['gameplay', 'cursorSize'],
                    min: 0.5,
                    max: 2,
                    step: 0.1
                },
                {
                    id: 'cursorWidth',
                    type: 'slider',
                    label: 'Cursor Width',
                    path: ['gameplay', 'cursorWidth'],
                    min: 1,
                    max: 6,
                    step: 1
                },
                {
                    id: 'cursorBorderWidth',
                    type: 'slider',
                    label: 'Border Width',
                    path: ['gameplay', 'cursorBorderWidth'],
                    min: 1,
                    max: 10,
                    step: 1
                },
                {
                    id: 'cursorBorderColor',
                    type: 'swatch',
                    label: 'Border Color',
                    path: ['gameplay', 'cursorBorderColor'],
                    options: ['#000000', '#ffffff', '#00ffcc', '#ff55aa', '#55ff55', '#ffff55', '#ff5500']
                },
                {
                    id: 'cursorSkin',
                    type: 'selection',
                    label: 'Crosshair Style',
                    path: ['gameplay', 'cursorSkin'],
                    options: ['classic', 'dot', 'circle']
                }
            ],
            ui: [
                {
                    id: 'uiScale',
                    type: 'slider',
                    label: 'UI Scale',
                    path: ['ui', 'scale'],
                    min: 0.75,
                    max: 1.5,
                    step: 0.05
                },
                {
                    id: 'smallTextScale',
                    type: 'slider',
                    label: 'Small Text Scale',
                    path: ['ui', 'smallTextScale'],
                    min: 1.0,
                    max: 1.8,
                    step: 0.1,
                    showSmallTextPreview: true
                }
            ],
            controls: [
                {
                    type: 'section',
                    label: 'MOVEMENT'
                },
                {
                    id: 'move_up',
                    type: 'keybind',
                    label: 'Move Up',
                    path: ['controls', 'moveUp']
                },
                {
                    id: 'move_down',
                    type: 'keybind',
                    label: 'Move Down',
                    path: ['controls', 'moveDown']
                },
                {
                    id: 'move_left',
                    type: 'keybind',
                    label: 'Move Left',
                    path: ['controls', 'moveLeft']
                },
                {
                    id: 'move_right',
                    type: 'keybind',
                    label: 'Move Right',
                    path: ['controls', 'moveRight']
                },
                {
                    type: 'section',
                    label: 'COMBAT'
                },
                {
                    id: 'shoot',
                    type: 'keybind',
                    label: 'Shoot',
                    path: ['controls', 'shoot']
                },
                {
                    id: 'pause',
                    type: 'keybind',
                    label: 'Pause',
                    path: ['controls', 'pause']
                },
                {
                    id: 'hack',
                    type: 'keybind',
                    label: 'Hack',
                    path: ['controls', 'hack']
                },
                {
                    id: 'hack_cycle',
                    type: 'keybind',
                    label: 'Cycle Hack',
                    path: ['controls', 'hackCycle']
                },
                {
                    id: 'augments',
                    type: 'keybind',
                    label: 'Augments Menu',
                    path: ['controls', 'augments']
                },
                {
                    id: 'set_ultimate',
                    type: 'keybind',
                    label: 'Set Ultimate',
                    path: ['controls', 'setUltimate']
                }
            ],
            audio: [
                {
                    id: 'audio_muted',
                    type: 'toggle',
                    label: 'Mute All Audio',
                    path: ['audio', 'muted']
                },
                {
                    id: 'audio_master',
                    type: 'slider',
                    label: 'Master Volume',
                    path: ['audio', 'masterVolume'],
                    min: 0,
                    max: 1,
                    step: 0.05
                },
                {
                    id: 'audio_sfx',
                    type: 'slider',
                    label: 'SFX Volume',
                    path: ['audio', 'sfxVolume'],
                    min: 0,
                    max: 1,
                    step: 0.05
                },
                {
                    id: 'audio_music',
                    type: 'slider',
                    label: 'Music Volume',
                    path: ['audio', 'musicVolume'],
                    min: 0,
                    max: 1,
                    step: 0.05
                }
            ]
        },
        footer: [
            { id: 'settings_back', text: 'BACK', action: 'closeSettingsMenu', style: 'default' }
        ]
    },
    GAME_OVER_MENU: [
        { id: 'play_again', text: 'PLAY AGAIN', action: 'startGame', style: 'danger' },
        { id: 'main_menu', text: 'MAIN MENU', action: 'returnToMainMenu', style: 'default' }
    ],
    PAUSE_MENU: [
        { id: 'continue', text: 'CONTINUE', action: 'resumeGame', style: 'default' },
        { id: 'augments', text: 'AUGMENTS', action: 'openAugmentsMenu', args: ['pause'], style: 'default' },
        { id: 'codex', text: 'CODEX', action: 'openSynergyCodex', args: ['pause'], style: 'default' },
        { id: 'achievements', text: 'ACHIEVEMENTS', action: 'openAchievementsMenu', args: ['pause'], style: 'default' },
        { id: 'settings', text: 'SETTINGS', action: 'openSettingsMenu', args: ['pause'], style: 'default' },
        { id: 'restart', text: 'RESTART', action: 'reloadGame', style: 'default' }
    ],
    UPGRADES_MENU: [
        { id: 'upgrade_slot_1', text: 'Upgrade Option 1', action: 'selectUpgrade', style: 'card' },
        { id: 'upgrade_slot_2', text: 'Upgrade Option 2', action: 'selectUpgrade', style: 'card' },
        { id: 'upgrade_slot_3', text: 'Upgrade Option 3', action: 'selectUpgrade', style: 'card' }
    ]
};
