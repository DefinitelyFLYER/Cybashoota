import HackManager from '../systems/HackManager.js';
import { getDifficultyConfig } from '../data/DifficultyData.js';

export default class Game {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.modules = new Map();
        this.addModule('hack', new HackManager());
        this.lastTime = 0;
        this.isPaused = false;
        this.isGameOver = false;
        this.isVictory = false;
        this.victoryModalOpen = false;
        this.justUnlockedChallenged = false;
        this.gameState = 'MENU';
        this.difficulty = 'normal';
        this.challengedUnlockKey = 'cyberpunk_unlocked_challenged';
        this.settingsOpen = false;
        this.augmentsOpen = false;
        this.achievementsOpen = false;
        this.settingsKey = 'cyberpunk_settings';
        this.settings = {
            performance: {
                particles: true,
                enemyHealthBars: true,
                glowEffects: true,
                projectileTrails: true,
                maxParticles: 250,
                backgroundGrid: true,
                showFps: false
            },
            gameplay: {
                autoFire: false,
                resumeCooldown: true,
                pauseOnBlur: true,
                aimAssistStrength: 1,
                cameraSmoothing: 0.5,
                screenShake: 1,
                confirmWarnings: true,
                doubleRightClickScrap: false,
                suppressedWarnings: {},
                crosshairColor: '#00ffcc',
                cursorBorderEnabled: true,
                cursorBorderColor: '#000',
                cursorBorderWidth: 4,
                cursorWidth: 2,
                cursorSize: 1,
                cursorSkin: 'classic'
            },
            ui: {
                scale: 1,
                smallTextScale: 1
            },
            audio: {
                muted: false,
                masterVolume: 0.7,
                sfxVolume: 0.8,
                musicVolume: 0.45
            },
            controls: {
                moveUp: 'KeyW',
                moveDown: 'KeyS',
                moveLeft: 'KeyA',
                moveRight: 'KeyD',
                shoot: 'Mouse0',
                pause: 'Escape',
                hack: 'Space',
                hackCycle: 'KeyQ',
                augments: 'KeyE',
                setUltimate: 'KeyR'
            }
        };

        this.pauseResumeCooldownTimer = 0;
        this.pauseResumeCooldownDuration = 3000;
        this._resumeGraceTimer = 0;
        this.isSignalJammed = false;
        this.timeScale = 1;

        this._loadPersistentSettings();
        this._resizeCanvas();
        window.addEventListener('resize', () => this._resizeCanvas());
        window.addEventListener('keydown', (e) => this._handleGlobalKeydown(e));
        window.addEventListener('blur', () => this._handleWindowInactivity());
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this._handleWindowInactivity();
            }
        });

        this.canvas.addEventListener('wheel', (e) => {
            const input = this.getModule('input');
            if (input && typeof input.handleWheelEvent === 'function') {
                input.handleWheelEvent(e);
            }
        }, { passive: false });

        this.UNIT_SIZE = 100;
        this.fps = 60;
        this._fpsAccTime = 0;
        this._fpsFrames = 0;

        this.center = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2
        };
    }

    addModule(name, moduleInstance) {
        this.modules.set(name, moduleInstance);
        if (typeof moduleInstance.init === 'function') {
            moduleInstance.init(this);
        }
        console.log(`Module [${name}] initialized.`);
    }

    getModule(name) {
        return this.modules.get(name);
    }

    _resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.center = { x: this.canvas.width / 2, y: this.canvas.height / 2 };
        const scale = Math.max(0.5, Math.min(2.5, Math.min(this.canvas.width / 1920, this.canvas.height / 1080)));
        this.UNIT_SIZE = 100 * scale;
    }

    getUnitScale() {
        return (this.UNIT_SIZE || 100) / 100;
    }

    start() {
        requestAnimationFrame(this._gameLoop.bind(this));
    }

    getDifficulty() {
        return getDifficultyConfig(this.difficulty);
    }

    startGame(difficulty = null) {
        if (difficulty) {
            this.difficulty = difficulty;
        }
        this.resetGame();
        this.gameState = 'PLAYING';
        this.isPaused = false;
        this.isGameOver = false;
        this.lastTime = performance.now();
    }

    resetGame() {
        const resets = [
            'player', 'camera', 'ui', 'projectiles', 'enemies', 'drones', 'powerups',
            'experience', 'director', 'upgrades', 'particles', 'hack', 'augments', 'synergies', 'achievements'
        ];

        for (const name of resets) {
            const module = this.getModule(name);
            if (module && typeof module.reset === 'function') {
                module.reset();
            }
        }

        this.isPaused = false;
        this.isGameOver = false;
        this.isVictory = false;
        this.victoryModalOpen = false;
        this.justUnlockedChallenged = false;
        this._victoryCountedForRun = false;
        this.augmentsOpen = false;
        this.achievementsOpen = false;
        this.pauseResumeCooldownTimer = 0;
        this.isSignalJammed = false;
    }

    _loadPersistentSettings() {
        try {
            const raw = localStorage.getItem(this.settingsKey);
            if (!raw) return;
            const stored = JSON.parse(raw);
            if (stored.performance) {
                this.settings.performance = { ...this.settings.performance, ...stored.performance };
            }
            if (stored.gameplay) {
                this.settings.gameplay = { ...this.settings.gameplay, ...stored.gameplay };
            }
            if (stored.ui) {
                this.settings.ui = { ...this.settings.ui, ...stored.ui };
            }
            if (stored.audio) {
                this.settings.audio = { ...this.settings.audio, ...stored.audio };
            }
            if (stored.controls) {
                this.settings.controls = { ...this.settings.controls, ...stored.controls };
            }
        } catch (error) {
            console.warn('Could not load settings from storage.', error);
        }
    }

    _savePersistentSettings() {
        try {
            localStorage.setItem(this.settingsKey, JSON.stringify(this.settings));
        } catch (error) {
            console.warn('Could not save settings to storage.', error);
        }
    }

    _gameLoop(timestamp) {
        const rawDelta = timestamp - this.lastTime;
        let deltaTime = rawDelta;
        if (deltaTime < 0) deltaTime = 0;
        if (deltaTime > 100) deltaTime = 16; 
        this.lastTime = timestamp;

        if (rawDelta > 0 && rawDelta < 1000) {
            this._fpsAccTime += rawDelta;
            this._fpsFrames += 1;
            if (this._fpsAccTime >= 500) {
                this.fps = Math.round((this._fpsFrames * 1000) / this._fpsAccTime);
                this._fpsAccTime = 0;
                this._fpsFrames = 0;
            }
        }

        if (this.pauseResumeCooldownTimer > 0) {
            if (this._resumeGraceTimer > 0) {
                this._resumeGraceTimer -= deltaTime;
            } else if (this._hasAnyGameplayInput()) {
                this.pauseResumeCooldownTimer = 0;
                this.isPaused = false;
            } else {
                this.pauseResumeCooldownTimer -= deltaTime;
                if (this.pauseResumeCooldownTimer <= 0) {
                    this.pauseResumeCooldownTimer = 0;
                    this.isPaused = false;
                }
            }
        }

        const audio = this.getModule('audio');
        if (audio && typeof audio.updateAudioState === 'function') {
            audio.updateAudioState(deltaTime);
        }

        const upgrades = this.getModule('upgrades');
        const isMenuOpen = upgrades && upgrades.isSelectionActive;

        if (this.gameState === 'PLAYING' && !isMenuOpen && !this.isPaused && !this.isGameOver) {
            this._update(deltaTime * (this.timeScale || 1));
        }

        if (this.gameState === 'MENU' || isMenuOpen || this.isPaused || this.isGameOver || this.settingsOpen || this.augmentsOpen) {
            this._updateMenuInput(deltaTime);
        }

        this._draw();

        requestAnimationFrame(this._gameLoop.bind(this));
    }

    _updateMenuInput(deltaTime) {
        const gamepad = this.getModule('gamepad');
        if (gamepad && typeof gamepad.update === 'function') {
            gamepad.update();
        }

        const input = this.getModule('input');
        const wheelDelta = input && typeof input.consumeWheelDelta === 'function'
            ? input.consumeWheelDelta()
            : 0;
        const menu = this.getModule('menu');
        if (wheelDelta && menu && typeof menu.handleScroll === 'function') {
            menu.handleScroll(wheelDelta);
        }

        const proj = this.getModule('projectiles');
        if (proj && typeof proj.updateMenu === 'function') {
            proj.updateMenu(deltaTime);
        }

        if (menu && typeof menu.update === 'function') {
            menu.update(deltaTime);
        }

        const upgrades = this.getModule('upgrades');
        if (upgrades && upgrades.isSelectionActive && typeof upgrades.update === 'function') {
            upgrades.update(deltaTime);
        }

        this._updateGamepadMenuButton();
    }

    _update(deltaTime) {
        for (let module of this.modules.values()) {
            if (typeof module.update === 'function') {
                module.update(deltaTime);
            }
        }

        this._updateGamepadMenuButton();
    }

    _draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const bg = this.getModule('background');
        const camera = this.getModule('camera');
        const player = this.getModule('player');
        const screenSpaceKeys = new Set(['background', 'menu', 'ui', 'upgrades', 'debug']);

        this.ctx.save();
        if (camera && player && this.gameState !== 'MENU') {
            this.ctx.translate(this.center.x + (camera.shakeX || 0), this.center.y + (camera.shakeY || 0));
            this.ctx.scale(camera.zoom || 1, camera.zoom || 1);
            this.ctx.translate(
                -this.center.x + (player.pos.x - camera.x),
                -this.center.y + (player.pos.y - camera.y)
            );
        }

        if (bg && bg.draw) bg.draw(this.ctx);

        if (this.gameState !== 'MENU') {
            for (const [key, module] of this.modules) {
                if (module.draw && !screenSpaceKeys.has(key)) {
                    module.draw(this.ctx);
                }
            }
        }
        this.ctx.restore();

        if (this.gameState !== 'MENU') {
            const ui = this.getModule('ui');
            if (ui && ui.draw) ui.draw(this.ctx);
        }

        const upgrades = this.getModule('upgrades');
        if (upgrades && upgrades.isSelectionActive && upgrades.draw) {
            upgrades.draw(this.ctx);
        }

        const menu = this.getModule('menu');
        if (menu && typeof menu.draw === 'function') {
            menu.draw(this.ctx);
        }

        const debug = this.getModule('debug');
        if (debug && typeof debug.draw === 'function') {
            debug.draw(this.ctx);
        }

        const ui = this.getModule('ui');
        const input = this.getModule('input');
        const projectiles = this.getModule('projectiles');
        if (ui && ui.drawCursor && input) {
            ui.drawCursor(this.ctx, input, this.settings, projectiles);
        }
    }

    _handleGlobalKeydown(e) {
        if (e.code === 'F9') {
            const debug = this.getModule('debug');
            if (debug && debug.unlocked) {
                e.preventDefault();
                debug.togglePanel();
                return;
            }
        }
        const menu = this.getModule('menu');
        if (menu && menu.isWaitingForKey) return;

        const pauseKey = this.settings.controls?.pause ?? 'Escape';
        const augmentsKey = this.settings.controls?.augments ?? 'KeyE';

        if (e.code === augmentsKey) {
            if (this.gameState !== 'PLAYING' || this.isGameOver || this.settingsOpen) return;
            if (this.pauseResumeCooldownTimer > 0) return;

            const upgrades = this.getModule('upgrades');
            if (upgrades && upgrades.isSelectionActive) return;

            if (this.augmentsOpen) {
                if (menu && typeof menu.closeAugmentsMenu === 'function') {
                    menu.closeAugmentsMenu();
                } else {
                    this.augmentsOpen = false;
                }
            } else if (menu && typeof menu.openAugmentsMenu === 'function') {
                menu.openAugmentsMenu(this.isPaused ? 'pause' : 'gameplay');
            }
            return;
        }

        if (e.code !== pauseKey) return;

        if (this.settingsOpen) {
            if (menu && typeof menu.closeSettingsMenu === 'function') {
                menu.closeSettingsMenu();
            } else {
                this.settingsOpen = false;
            }
            return;
        }

        if (this.augmentsOpen) {
            if (menu && typeof menu.closeAugmentsMenu === 'function') {
                menu.closeAugmentsMenu();
            } else {
                this.augmentsOpen = false;
            }
            return;
        }

        if (this.gameState !== 'PLAYING' || this.isGameOver) return;
        if (this.pauseResumeCooldownTimer > 0) return;

        const upgrades = this.getModule('upgrades');
        if (upgrades && upgrades.isSelectionActive) return;

        if (this.isPaused) {
            this.resumeGame();
        } else {
            this.isPaused = true;
        }
    }

    _updateGamepadMenuButton() {
        const gamepad = this.getModule('gamepad');
        if (!gamepad || gamepad.gamepadIndex === null) return;
        if (!gamepad.justPressed.menu) return;

        if (this.settingsOpen) {
            const menu = this.getModule('menu');
            if (menu && typeof menu.closeSettingsMenu === 'function') {
                menu.closeSettingsMenu();
            } else {
                this.settingsOpen = false;
            }
            return;
        }

        if (this.augmentsOpen) {
            const menu = this.getModule('menu');
            if (menu && typeof menu.closeAugmentsMenu === 'function') {
                menu.closeAugmentsMenu();
            } else {
                this.augmentsOpen = false;
            }
            return;
        }

        if (this.gameState !== 'PLAYING' || this.isGameOver) return;
        if (this.pauseResumeCooldownTimer > 0) return;

        const upgrades = this.getModule('upgrades');
        if (upgrades && upgrades.isSelectionActive) return;

        if (this.isPaused) {
            this.resumeGame();
        } else {
            this.isPaused = true;
        }
    }

    _hasAnyGameplayInput() {
        const input = this.getModule('input');
        if (input) {
            if (input.isMouseDown || input.isHackPressed || input.isHackCyclePressed || input.isUltimatePressed) {
                return true;
            }
            if (input.keys && Object.values(input.keys).some(Boolean)) {
                return true;
            }
            if (input.mouseButtons && Object.values(input.mouseButtons).some(Boolean)) {
                return true;
            }
        }
        const gamepad = this.getModule('gamepad');
        if (gamepad && gamepad.gamepadIndex !== null) {
            const b = gamepad.buttons;
            if (b.A || b.B || b.X || b.Y || b.RT || b.up || b.down || b.left || b.right) {
                return true;
            }
        }
        return false;
    }

    _handleWindowInactivity() {
        if (!this.settings?.gameplay?.pauseOnBlur) return;
        if (this.gameState !== 'PLAYING' || this.isGameOver) return;
        const upgrades = this.getModule('upgrades');
        if (upgrades && upgrades.isSelectionActive) return;
        if (this.pauseResumeCooldownTimer > 0) {
            this.pauseResumeCooldownTimer = 0;
        }
        this.isPaused = true;
    }


    resumeGame() {
        if (this.settings.gameplay.resumeCooldown) {
            this.pauseResumeCooldownTimer = this.pauseResumeCooldownDuration;
            this._resumeGraceTimer = 220;
            this.isPaused = true;
        } else {
            this.isPaused = false;
        }
    }

    returnToMainMenu() {
        this.gameState = 'MENU';
        this.isPaused = false;
        this.isGameOver = false;
        this.isVictory = false;
        this.victoryModalOpen = false;
        this.justUnlockedChallenged = false;
        this._victoryCountedForRun = false;
        this.augmentsOpen = false;
        this.achievementsOpen = false;
    }

    isWarningEnabled(key) {
        if (this.settings?.gameplay?.confirmWarnings === false) return false;
        return !this.settings?.gameplay?.suppressedWarnings?.[key];
    }

    suppressWarning(key) {
        if (!key || !this.settings?.gameplay) return;
        if (!this.settings.gameplay.suppressedWarnings) {
            this.settings.gameplay.suppressedWarnings = {};
        }
        this.settings.gameplay.suppressedWarnings[key] = true;
        this._savePersistentSettings();
    }

    isChallengedUnlocked() {
        try {
            return localStorage.getItem(this.challengedUnlockKey) === 'true';
        } catch {
            return false;
        }
    }

    setChallengedUnlocked(unlocked) {
        try {
            if (unlocked) {
                localStorage.setItem(this.challengedUnlockKey, 'true');
            } else {
                localStorage.removeItem(this.challengedUnlockKey);
            }
        } catch (err) {
            console.warn('Could not update challenged unlock state:', err);
        }
    }

    _recordDifficultyVictoryAchievements() {
        if (this._victoryCountedForRun) return;
        this._victoryCountedForRun = true;
        const achMgr = this.getModule('achievements');
        if (!achMgr) return;
        achMgr.incrementStat('runsWon', 1, 'runs_completed');
        if (this.difficulty === 'easy') achMgr.unlock('clear_easy');
        else if (this.difficulty === 'normal') achMgr.unlock('clear_normal');
        else if (this.difficulty === 'hard') achMgr.unlock('clear_hard');
        else if (this.difficulty === 'challenged') achMgr.unlock('unchallenged');
    }

    triggerVictoryModal() {
        if (this.victoryModalOpen || this.isGameOver) return;
        this.victoryModalOpen = true;
        this.isPaused = true;
        if (this.difficulty === 'hard' && !this.isChallengedUnlocked()) {
            this.setChallengedUnlocked(true);
            this.justUnlockedChallenged = true;
        }
        this._recordDifficultyVictoryAchievements();
    }

    continueEndless() {
        this.victoryModalOpen = false;
        this.isVictory = false;
        this.isGameOver = false;
        this.isPaused = false;
        this.lastTime = performance.now();
    }

    finishRunAsVictory() {
        this.victoryModalOpen = false;
        this.isVictory = true;
        this.isGameOver = true;
        this.isPaused = true;
        this.augmentsOpen = false;
        this._recordDifficultyVictoryAchievements();
    }

    gameOver() {
        const director = this.getModule('director');
        this.victoryModalOpen = false;
        this.isVictory = Boolean(director?.isEndless || director?.victoryTriggered);
        this.isPaused = true;
        this.isGameOver = true;
        this.augmentsOpen = false;
        if (this.isVictory) {
            this._recordDifficultyVictoryAchievements();
        }
        const player = this.getModule('player');
        const achMgr = this.getModule('achievements');
        if (achMgr && player?.lastDamageSource) {
            if (player.lastDamageSource.codexId === 'SQUARE') achMgr.unlock('boom_victim');
            if (player.lastDamageSource.codexId === 'BOSS_FINAL_TITAN') achMgr.unlock('beam_victim');
        }
        console.log("Game Over state triggered.");
    }
}

