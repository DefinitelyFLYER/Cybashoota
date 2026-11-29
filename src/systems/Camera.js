export default class Camera {
    constructor() {
        this.game = null;
        this.x = 0;
        this.y = 0;
        this.zoom = 1.0;
        this.targetZoom = 1.0;
        this.lookAheadX = 0;
        this.lookAheadY = 0;
        this.shakeTrauma = 0;
        this.shakeX = 0;
        this.shakeY = 0;
        this.zoomPulse = 0;
        this._shakeTime = 0;
    }

    init(game) {
        this.game = game;
        this.reset();
    }

    reset() {
        const player = this.game?.getModule('player');
        this.x = player ? player.pos.x : (this.game?.center?.x || 0);
        this.y = player ? player.pos.y : (this.game?.center?.y || 0);
        this.zoom = 1.0;
        this.targetZoom = 1.0;
        this.lookAheadX = 0;
        this.lookAheadY = 0;
        this.shakeTrauma = 0;
        this.shakeX = 0;
        this.shakeY = 0;
        this.zoomPulse = 0;
        this._shakeTime = 0;
    }

    addShake(amount = 0.25) {
        this.shakeTrauma = Math.min(1, this.shakeTrauma + amount);
    }

    triggerZoomPulse(deltaZoom = -0.08) {
        this.zoomPulse = Math.max(-0.14, Math.min(0.1, this.zoomPulse + deltaZoom));
    }

    screenToWorld(sx, sy) {
        const center = this.game?.center || { x: 0, y: 0 };
        const z = this.zoom || 1;
        return {
            x: (sx - center.x) / z + this.x,
            y: (sy - center.y) / z + this.y
        };
    }

    worldToScreen(wx, wy, includeShake = true) {
        const center = this.game?.center || { x: 0, y: 0 };
        const z = this.zoom || 1;
        const ox = includeShake ? this.shakeX : 0;
        const oy = includeShake ? this.shakeY : 0;
        return {
            x: (wx - this.x) * z + center.x + ox,
            y: (wy - this.y) * z + center.y + oy
        };
    }

    getVisibleWorldBounds(margin = 0) {
        const w = this.game?.canvas?.width || 1920;
        const h = this.game?.canvas?.height || 1080;
        const z = Math.max(0.5, this.zoom || 1);
        const halfW = (w * 0.5) / z;
        const halfH = (h * 0.5) / z;
        return {
            x: this.x,
            y: this.y,
            halfW,
            halfH,
            left: this.x - halfW - margin,
            right: this.x + halfW + margin,
            top: this.y - halfH - margin,
            bottom: this.y + halfH + margin
        };
    }

    update(deltaTime) {
        if (!this.game || this.game.gameState !== 'PLAYING') return;
        const upgrades = this.game.getModule('upgrades');
        if (this.game.isPaused || this.game.isGameOver || this.game.settingsOpen || this.game.augmentsOpen || upgrades?.isSelectionActive) {
            return;
        }

        const player = this.game.getModule('player');
        if (!player) return;

        const dtSec = Math.min(0.05, Math.max(0.001, deltaTime / 1000));
        const unitScale = this.game.getUnitScale ? this.game.getUnitScale() : 1;
        const unitSize = this.game.UNIT_SIZE || 100;
        const w = this.game.canvas.width;
        const h = this.game.canvas.height;

        const smoothing = Math.max(0, Math.min(1, this.game.settings?.gameplay?.cameraSmoothing ?? 0.5));
        const followRate = 18 - smoothing * 13.5; // 18 (snappy) -> 4.5 (ultra-smooth)
        const zoomRate = 4.5 - smoothing * 3.3;    // 4.5 (snappy) -> 1.2 (ultra-smooth)
        const lookRate = 10 - smoothing * 6.5;

        // 1. Aim Look-Ahead (Mouse or Gamepad Right Stick), scaled by bullet velocity
        let aimDirX = 0;
        let aimDirY = 0;
        let aimDistFrac = 0;

        const gamepad = this.game.getModule('gamepad');
        const projMgr = this.game.getModule('projectiles');
        const padX = gamepad?.axes?.[2] || 0;
        const padY = gamepad?.axes?.[3] || 0;
        const padMag = Math.hypot(padX, padY);

        if (padMag > 0.2) {
            aimDirX = padX / padMag;
            aimDirY = padY / padMag;
            aimDistFrac = Math.min(1, padMag);
        } else if (projMgr) {
            const pScreen = this.worldToScreen(player.pos.x, player.pos.y, false);
            const dx = projMgr.mouseX - pScreen.x;
            const dy = projMgr.mouseY - pScreen.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 1) {
                aimDirX = dx / dist;
                aimDirY = dy / dist;
                const refRadius = Math.min(w, h) * 0.42;
                aimDistFrac = Math.min(1, dist / Math.max(1.2 * unitSize, refRadius));
            }
        }

        const bulletSpeed = player.getStat ? player.getStat('bulletSpeed') : 600;
        const velRatio = Math.max(1, bulletSpeed / 600);
        const velBonus = Math.min(1.85, 1 + (velRatio - 1) * 0.45);
        const maxSafeOffset = (Math.min(w, h) * 0.20) / Math.max(0.7, this.zoom);
        const lookDist = Math.min(maxSafeOffset, 1.15 * unitSize * velBonus) * aimDistFrac;

        const targetLookX = aimDirX * lookDist;
        const targetLookY = aimDirY * lookDist;
        const lookAlpha = 1 - Math.exp(-lookRate * dtSec);
        this.lookAheadX += (targetLookX - this.lookAheadX) * lookAlpha;
        this.lookAheadY += (targetLookY - this.lookAheadY) * lookAlpha;

        // 2. Smooth Player Follow
        const targetX = player.pos.x + this.lookAheadX;
        const targetY = player.pos.y + this.lookAheadY;
        const followAlpha = 1 - Math.exp(-followRate * dtSec);
        this.x += (targetX - this.x) * followAlpha;
        this.y += (targetY - this.y) * followAlpha;

        // 3. Dynamic Zoom (visible enemy count, boss fights, player speed, overload pulse)
        const enemyMgr = this.game.getModule('enemies');
        const bounds = this.getVisibleWorldBounds(0.4 * unitSize);
        let visibleEnemies = 0;
        let hasActiveBoss = false;

        if (enemyMgr && enemyMgr.enemies) {
            for (const e of enemyMgr.enemies) {
                if (e.isBoss) hasActiveBoss = true;
                if (e.x >= bounds.left && e.x <= bounds.right && e.y >= bounds.top && e.y <= bounds.bottom) {
                    visibleEnemies++;
                }
            }
        }

        // 0..5 enemies -> subtle +0.03 zoom-in; 6..45 enemies -> up to -0.22 zoom-out
        let desiredZoom = 1.0;
        if (visibleEnemies <= 5) {
            desiredZoom += 0.03 * (1 - visibleEnemies / 5);
        } else {
            const crowdT = Math.min(1, (visibleEnemies - 5) / 40);
            desiredZoom -= crowdT * 0.22;
        }

        // Boss Arena framing (wider zoom for 2x Final Boss arena)
        if (hasActiveBoss || enemyMgr?.bossArena) {
            const unitSize = this.game.UNIT_SIZE || 100;
            const arenaR = enemyMgr?.getBossArenaRadius ? enemyMgr.getBossArenaRadius() : 7.0 * unitSize;
            const bossZoom = arenaR > 10 * unitSize ? 0.76 : 0.84;
            desiredZoom = Math.min(desiredZoom, bossZoom);
        }

        // High movement speed subtle zoom-out
        const moveSpeed = player.getStat ? player.getStat('moveSpeed') : 200;
        const speedBonus = Math.max(0, (moveSpeed - 240) / 350);
        desiredZoom -= Math.min(0.06, speedBonus * 0.06);

        this.targetZoom = Math.max(0.68, Math.min(1.06, desiredZoom));

        // Decay overload/event zoom pulse
        this.zoomPulse *= Math.exp(-5.0 * dtSec);
        if (Math.abs(this.zoomPulse) < 0.0005) this.zoomPulse = 0;

        const finalTargetZoom = Math.max(0.62, Math.min(1.10, this.targetZoom + this.zoomPulse));
        const zoomAlpha = 1 - Math.exp(-zoomRate * dtSec);
        this.zoom += (finalTargetZoom - this.zoom) * zoomAlpha;

        // 4. Screen Shake (Trauma-based)
        this.shakeTrauma = Math.max(0, this.shakeTrauma - dtSec * 1.25);
        const shakeSetting = Math.max(0, Math.min(1, this.game.settings?.gameplay?.screenShake ?? 1.0));
        if (this.shakeTrauma > 0.001 && shakeSetting > 0) {
            this._shakeTime += dtSec * 55;
            const curve = this.shakeTrauma * 0.65 + this.shakeTrauma * this.shakeTrauma * 0.35;
            const mag = curve * 0.30 * unitSize * shakeSetting;
            this.shakeX = (Math.sin(this._shakeTime * 1.7) * 0.65 + (Math.random() * 2 - 1) * 0.35) * mag;
            this.shakeY = (Math.cos(this._shakeTime * 2.3) * 0.65 + (Math.random() * 2 - 1) * 0.35) * mag;
        } else {
            this.shakeX = 0;
            this.shakeY = 0;
        }
    }
}
