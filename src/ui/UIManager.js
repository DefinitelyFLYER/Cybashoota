import { SPAWN_TIMELINE } from '../data/SpawnTimeline.js';

export default class UIManager {
    constructor() {
        this.score = 0;
        this.highScore = Number(localStorage.getItem('cyberpunk_highscore')) || 0;
        this.isNewHighScore = false;
        this.notifications = [];
        this.achievementToasts = [];
        this.damageVignette = { active: false, elapsed: 0, attackMs: 150, fadeMs: 600, type: 'hp' };
    }

    queueAchievementToast(entry) {
        if (!entry) return;
        this.achievementToasts.push({
            ...entry,
            timer: 3600,
            maxTimer: 3600
        });
    }

    triggerDamageVignette(type = 'hp') {
        this.damageVignette = {
            active: true,
            elapsed: 0,
            attackMs: type === 'armor' ? 100 : 150,
            fadeMs: type === 'armor' ? 420 : 600,
            type
        };
    }

    init(game) {
        this.game = game;
    }

    addScore(points) {
        this.score += points;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.isNewHighScore = true;
            localStorage.setItem('cyberpunk_highscore', this.highScore);
        }
    }

    showNotification(text, color) {
        this.notifications.push({
            text: text.toUpperCase(),
            color: color,
            alpha: 1,
            y: 0
        });
    }

    _drawActiveBuffs(ctx) {
        const powerUpMgr = this.game.getModule('powerups');
        if (!powerUpMgr || powerUpMgr.activeEffects.length === 0) return;

        const iconSize = 32;
        const spacing = 12;
        const startX = 20;
        const player = this.game.getModule('player');
        const hasArmor = player && typeof player.getMaxArmor === 'function' && player.getMaxArmor() > 0;
        let startY = hasArmor ? 145 : 120;

        powerUpMgr.activeEffects.forEach((effect, i) => {
            const rowY = startY + i * (iconSize + spacing);
            const rowX = startX;

            ctx.save();
            
            ctx.lineWidth = 2;
            ctx.strokeStyle = effect.color;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.shadowBlur = 10;
            ctx.shadowColor = effect.color;
            
            ctx.strokeRect(rowX, rowY, iconSize, iconSize);
            ctx.fillRect(rowX, rowY, iconSize, iconSize);

            const img = powerUpMgr.sprites.get(effect.id);
            if (img && img.isReady) {
                ctx.drawImage(img, rowX + 2, rowY + 2, iconSize - 4, iconSize - 4);
            }

            ctx.shadowBlur = 0;

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 12px "VT323", monospace';
            ctx.textAlign = 'left';
            ctx.fillText(effect.name.toUpperCase(), rowX + iconSize + 10, rowY + 12);

            const barW = 80;
            const barH = 4;
            const progress = effect.remaining / effect.duration;
            
            ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.fillRect(rowX + iconSize + 10, rowY + 20, barW, barH);
            
            ctx.fillStyle = effect.color;
            ctx.fillRect(rowX + iconSize + 10, rowY + 20, barW * progress, barH);

            ctx.restore();
        });
    }

    _drawNotifications(ctx, width = this.game.canvas.width, height = this.game.canvas.height) {
        const w = width;
        const h = height;

        for (let i = this.notifications.length - 1; i >= 0; i--) {
            const n = this.notifications[i];
            
            ctx.save();
            ctx.globalAlpha = n.alpha;
            ctx.fillStyle = n.color;
            ctx.font = 'bold 24px "VT323"';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 15;
            ctx.shadowColor = n.color;
            
            ctx.fillText(n.text, w / 2, h / 3 - n.y);
            ctx.restore();
        }
    }

    _drawXpBar(ctx, width = this.game.canvas.width) {
        const player = this.game.getModule('player');
        if (!player) return;

        const w = width;
        const barHeight = 6;
        
        ctx.fillStyle = 'rgba(0, 20, 20, 0.8)';
        ctx.fillRect(0, 0, w, barHeight);

        const progress = Math.min(player.xp / player.xpNextLevel, 1);
        const barWidth = w * progress;

        if (barWidth > 0) {
            ctx.save();
            ctx.fillStyle = '#00ffcc';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#00ffcc';
            ctx.fillRect(0, 0, barWidth, barHeight);
            ctx.restore();
        }

        ctx.save();
        ctx.fillStyle = '#00ffcc';
        ctx.font = 'bold 20px "VT323", monospace';
        ctx.textAlign = 'right';
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#00ffcc';
        ctx.fillText(`LVL ${player.level}`, w - 20, barHeight + 20);
        ctx.restore();
    }

    reset() {
        this.score = 0;
        this.isNewHighScore = false;
        this.notifications = [];
        this.achievementToasts = [];
        this.damageVignette = { active: false, elapsed: 0, attackMs: 150, fadeMs: 600, type: 'hp' };
    }

    queueAchievementToast(entry) {
        if (!entry) return;
        this.achievementToasts.push({
            ...entry,
            timer: 3600,
            maxTimer: 3600
        });
    }

    update(deltaTime) {
        if (this.achievementToasts.length > 0) {
            this.achievementToasts[0].timer -= deltaTime;
            if (this.achievementToasts[0].timer <= 0) {
                this.achievementToasts.shift();
            }
        }
        if (this.damageVignette?.active) {
            this.damageVignette.elapsed += deltaTime;
            if (this.damageVignette.elapsed >= this.damageVignette.attackMs + this.damageVignette.fadeMs) {
                this.damageVignette.active = false;
            }
        }
        const step = deltaTime / 16;
        for (let i = this.notifications.length - 1; i >= 0; i--) {
            const n = this.notifications[i];
            n.y += 1 * step;
            n.alpha -= 0.005 * step;
            if (n.alpha <= 0) this.notifications.splice(i, 1);
        }
    }

    _drawHackHud(ctx, virtualW, virtualH) {
        const hack = this.game.getModule('hack');
        if (!hack || !hack.unlockedHacks || hack.unlockedHacks.length === 0 || !hack.activeHack) return;

        const x = 20;
        const y = virtualH - 110;
        const width = 250;
        const height = 70;
        const barWidth = 200;
        const barHeight = 10;

        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x, y, width, height);

        ctx.strokeStyle = '#00ffcc';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = '#00ffcc';
        ctx.font = 'bold 16px "VT323", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`HACK: ${hack.activeHack}`, x + 12, y + 12);

        const cooldownY = y + 34;
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(x + 12, cooldownY, barWidth, barHeight);

        if (hack.cooldownTimer > 0 && hack.cooldownDuration > 0) {
            const progress = 1 - Math.min(1, Math.max(0, hack.cooldownTimer / hack.cooldownDuration));
            ctx.fillStyle = '#00ffcc';
            ctx.fillRect(x + 12, cooldownY, barWidth * progress, barHeight);

            ctx.fillStyle = '#ffffff';
            ctx.font = '13px "VT323", monospace';
            ctx.fillText(`RECHARGING ${Math.ceil(hack.cooldownTimer / 1000)}s`, x + 12, cooldownY + 16);
        } else {
            ctx.fillStyle = '#00ffcc';
            ctx.font = '13px "VT323", monospace';
            ctx.fillText('READY', x + 12, cooldownY + 16);
        }

        ctx.restore();
    }

    _drawUltimateHud(ctx, virtualW, virtualH) {
        const augmentMgr = this.game.getModule('augments');
        if (!augmentMgr || typeof augmentMgr.getActiveUltimateInfo !== 'function') return;
        const ult = augmentMgr.getActiveUltimateInfo();
        if (!ult) return;

        const hack = this.game.getModule('hack');
        const hasHackHud = hack && hack.unlockedHacks && hack.unlockedHacks.length > 0 && hack.activeHack;

        const x = hasHackHud ? 286 : 20;
        const y = virtualH - 110;
        const width = 260;
        const height = 70;
        const barWidth = 210;
        const barHeight = 10;

        ctx.save();
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(x, y, width, height);

        ctx.strokeStyle = ult.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = ult.color;
        ctx.font = 'bold 16px "VT323", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(`ULT: ${ult.name.toUpperCase()}`, x + 12, y + 12);

        const cooldownY = y + 34;
        ctx.fillStyle = 'rgba(255,255,255,0.15)';
        ctx.fillRect(x + 12, cooldownY, barWidth, barHeight);

        if (ult.activeTimer > 0 && ult.activeDuration > 0) {
            const activeProgress = Math.min(1, Math.max(0, ult.activeTimer / ult.activeDuration));
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(x + 12, cooldownY, barWidth * activeProgress, barHeight);

            ctx.fillStyle = '#ffffff';
            ctx.font = '13px "VT323", monospace';
            ctx.fillText(`ACTIVE ${(ult.activeTimer / 1000).toFixed(1)}s`, x + 12, cooldownY + 16);
        } else if (ult.cooldownTimer > 0 && ult.cooldownDuration > 0) {
            const progress = 1 - Math.min(1, Math.max(0, ult.cooldownTimer / ult.cooldownDuration));
            ctx.fillStyle = ult.color;
            ctx.fillRect(x + 12, cooldownY, barWidth * progress, barHeight);

            ctx.fillStyle = '#ffffff';
            ctx.font = '13px "VT323", monospace';
            ctx.fillText(`RECHARGING ${Math.ceil(ult.cooldownTimer / 1000)}s`, x + 12, cooldownY + 16);
        } else {
            ctx.fillStyle = ult.color;
            ctx.fillRect(x + 12, cooldownY, barWidth, barHeight);

            ctx.fillStyle = ult.color;
            ctx.font = '13px "VT323", monospace';
            ctx.fillText('READY', x + 12, cooldownY + 16);
        }

        ctx.restore();
    }

    _drawBossHud(ctx, virtualW) {
        const enemyMgr = this.game.getModule('enemies');
        if (!enemyMgr) return;

        if ((enemyMgr.bossWarningTimer || 0) > 0 && enemyMgr.bossWarningText) {
            const pulse = 0.55 + 0.45 * Math.sin(enemyMgr.bossWarningTimer * 0.015);
            ctx.save();
            ctx.globalAlpha = pulse;
            ctx.fillStyle = '#ff3300';
            ctx.font = 'bold 28px "VT323", monospace';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 16;
            ctx.shadowColor = '#ff3300';
            ctx.fillText(`⚠ ${enemyMgr.bossWarningText} ⚠`, virtualW / 2, 108);
            ctx.restore();
        }

        const bosses = typeof enemyMgr.getActiveBosses === 'function'
            ? enemyMgr.getActiveBosses()
            : (typeof enemyMgr.getActiveBoss === 'function' && enemyMgr.getActiveBoss() ? [enemyMgr.getActiveBoss()] : []);
        if (bosses.length === 0) return;

        const barW = Math.min(440, virtualW - 160);
        const barH = 14;
        const barX = (virtualW - barW) / 2;

        bosses.forEach((boss, idx) => {
            const barY = 58 + idx * 36;
            const hpRatio = Math.max(0, Math.min(1, boss.currentHp / Math.max(1, boss.maxHp)));

            ctx.save();
            ctx.fillStyle = 'rgba(15, 5, 10, 0.85)';
            ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);
            ctx.strokeStyle = boss.color || '#ff4400';
            ctx.lineWidth = 2;
            ctx.strokeRect(barX - 2, barY - 2, barW + 4, barH + 4);

            ctx.fillStyle = boss.color || '#ff4400';
            ctx.fillRect(barX, barY, barW * hpRatio, barH);

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 18px "VT323", monospace';
            ctx.textAlign = 'center';
            ctx.shadowBlur = 8;
            ctx.shadowColor = boss.color || '#ff4400';
            const empowerTag = boss.isEmpowered ? ' [EMPOWERED]' : '';
            ctx.fillText(
                `${(boss.codexName || boss.specialType || 'BOSS').toUpperCase()}${empowerTag}  (${Math.ceil(boss.currentHp)} / ${boss.maxHp})`,
                virtualW / 2,
                barY - 8
            );
            ctx.restore();
        });
    }

    _drawEmpDisruptionHud(ctx, virtualW, virtualH) {
        const player = this.game.getModule('player');
        if (!player || (player.empDisruptedTimer || 0) <= 0) return;

        ctx.save();
        ctx.fillStyle = '#00e5ff';
        ctx.font = 'bold 20px "VT323", monospace';
        ctx.textAlign = 'center';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00e5ff';
        const secs = (player.empDisruptedTimer / 1000).toFixed(1);
        ctx.fillText(`⚡ EMP DISRUPTED: DRONES & HACKS OFFLINE (${secs}s)`, virtualW / 2, 34);
        ctx.restore();
    }

    _drawSynergyHud(ctx, virtualW) {
        const synergyMgr = this.game.getModule('synergies');
        if (!synergyMgr || typeof synergyMgr.getActiveSynergyList !== 'function') return;
        const active = synergyMgr.getActiveSynergyList();
        if (active.length === 0) return;

        ctx.save();
        ctx.textAlign = 'right';
        ctx.font = 'bold 16px "VT323", monospace';
        let y = 70;

        for (const syn of active) {
            ctx.fillStyle = syn.color;
            ctx.shadowBlur = 8;
            ctx.shadowColor = syn.color;
            ctx.fillText(`★ ${syn.name.toUpperCase()}`, virtualW - 20, y);
            y += 20;
        }
        ctx.restore();
    }

    _getUiScale() {
        return Math.max(0.5, Math.min(2, Number(this.game?.settings?.ui?.scale ?? 1)));
    }

    drawCursor(ctx, inputModule, settings, projectiles) {
        if (!inputModule || !settings) return;

        const gamepad = this.game.getModule('gamepad');
        const useGamepadCursor = gamepad && gamepad.gamepadIndex !== null && projectiles;
        const x = useGamepadCursor && typeof projectiles.crosshairX === 'number'
            ? projectiles.crosshairX
            : inputModule.mouseX || 0;
        const y = useGamepadCursor && typeof projectiles.crosshairY === 'number'
            ? projectiles.crosshairY
            : inputModule.mouseY || 0;
        const gp = settings.gameplay || {};
        
        const color = gp.crosshairColor || '#00ffcc';
        const skin = gp.cursorSkin || 'classic'; 
        const borderEnabled = gp.cursorBorderEnabled !== false;
        const borderColor = gp.cursorBorderColor || '#ffffff';
        const cursorWidth = Math.max(1, Number(gp.cursorWidth ?? 2));
        const cursorSize = Math.max(0.5, Number(gp.cursorSize ?? 1));
        const borderW = Math.max(1, Number(gp.cursorBorderWidth ?? 4));

        const pulse = this.game.getModule('projectiles')?.crosshairPulse || 0;
        const gap = (4 + pulse * 8) * cursorSize;

        ctx.save();
        ctx.lineCap = 'round';

        const drawShape = (pathBuilder, isFill = false, borderOffset = 0) => {
            if (borderEnabled) {
                ctx.beginPath();
                pathBuilder(borderOffset);
                ctx.strokeStyle = borderColor;
                ctx.lineWidth = borderW;
                ctx.globalAlpha = 0.9;
                ctx.stroke();
            }
            
            ctx.beginPath();
            pathBuilder(0);
            ctx.strokeStyle = color;
            ctx.fillStyle = color;
            ctx.lineWidth = cursorWidth;
            ctx.globalAlpha = 1.0;
            
            if (isFill) ctx.fill(); 
            else ctx.stroke();
        };

        switch(skin.toLowerCase()) {
            case 'dot': {
                const r = (3 + pulse * 2) * cursorSize;
                drawShape((offset) => ctx.arc(x, y, r + offset, 0, Math.PI * 2), true, borderW * 0.5);
                break;
            }
            case 'circle': {
                const r = (10 + pulse * 6) * cursorSize;
                drawShape(() => ctx.arc(x, y, r, 0, Math.PI * 2), false, 0);
                drawShape(() => ctx.rect(x - 1, y - 1, 2, 2), true, 0);
                break;
            }
            case 'classic':
            default: {
                const len = 6 * cursorSize;
                const buildCross = () => {
                    ctx.moveTo(x, y - gap); ctx.lineTo(x, y - gap - len);
                    ctx.moveTo(x, y + gap); ctx.lineTo(x, y + gap + len);
                    ctx.moveTo(x - gap, y); ctx.lineTo(x - gap - len, y);
                    ctx.moveTo(x + gap, y); ctx.lineTo(x + gap + len, y);
                };
                
                drawShape(() => ctx.rect(x - 1, y - 1, 2, 2), true, 0);
                drawShape(buildCross, false, 0);
                break;
            }
        }
        ctx.restore();
    }

    _drawDamageVignette(ctx, w, h) {
        const v = this.damageVignette;
        if (!v || !v.active) return;

        const maxAlpha = v.type === 'armor' ? 0.34 : 0.50;
        let alpha = 0;
        if (v.elapsed < v.attackMs) {
            const t = Math.max(0, Math.min(1, v.elapsed / v.attackMs));
            alpha = maxAlpha * (1 - (1 - t) * (1 - t));
        } else {
            const t = Math.max(0, Math.min(1, (v.elapsed - v.attackMs) / v.fadeMs));
            alpha = maxAlpha * (1 - t) * (1 - t);
        }
        if (alpha <= 0.002) return;

        const cx = w * 0.5;
        const cy = h * 0.5;
        const innerR = Math.min(w, h) * 0.28;
        const outerR = Math.hypot(cx, cy);
        const colorRgb = v.type === 'armor' ? '255, 153, 0' : '255, 20, 45';

        ctx.save();
        const grad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
        grad.addColorStop(0, `rgba(${colorRgb}, 0)`);
        grad.addColorStop(0.65, `rgba(${colorRgb}, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${colorRgb}, ${alpha.toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
    }

    draw(ctx) {
        const w = this.game.canvas.width;
        const h = this.game.canvas.height;
        this._drawDamageVignette(ctx, w, h);
        const player = this.game.getModule('player');
        const director = this.game.getModule('director');
        const hack = this.game.getModule('hack');
        const uiScale = this._getUiScale();
        const virtualW = w / uiScale;
        const virtualH = h / uiScale;

        ctx.save();
        if (uiScale !== 1) {
            ctx.scale(uiScale, uiScale);
        }

        ctx.fillStyle = '#00ffcc';
        ctx.font = 'bold 28px "VT323", monospace';
        ctx.textAlign = 'left';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00ffcc';
        ctx.fillText(`SCORE: ${this.score.toString().padStart(6, '0')}`, 20, 40);
        const diff = this.game.getDifficulty ? this.game.getDifficulty() : null;
        if (diff) {
            ctx.save();
            ctx.font = 'bold 18px "VT323", monospace';
            ctx.fillStyle = diff.color || '#00ffcc';
            ctx.shadowColor = diff.color || '#00ffcc';
            ctx.fillText(`[${diff.name}]`, 215, 40);
            ctx.restore();
        }
        
        if (player) {
            ctx.save();
            ctx.font = 'bold 28px "VT323", monospace';
            ctx.textAlign = 'left';
            ctx.shadowBlur = 8;
            
            const currentHp = Math.min(player.stats.hp, player.stats.maxHp);
            const missingHp = player.stats.maxHp - currentHp;
            const healthText = "HP: " + "▮".repeat(Math.max(0, currentHp)) + "▯".repeat(Math.max(0, missingHp));
            
            ctx.fillStyle = '#00ffcc'; 
            ctx.shadowColor = '#00ffcc';
            ctx.fillText(healthText, 20, 75);

            if (player.stats.hp > player.stats.maxHp) {
                const extraHp = player.stats.hp - player.stats.maxHp;
                let shieldText = "";
                for(let i = 0; i < extraHp; i++) {
                    shieldText += "▮";
                }
                
                const metrics = ctx.measureText(healthText);
                ctx.fillStyle = '#00bbff';
                ctx.shadowColor = '#00bbff';
                ctx.fillText(shieldText, 20 + metrics.width, 75);
            }

            const maxArmor = typeof player.getMaxArmor === 'function' ? player.getMaxArmor() : 0;
            if (maxArmor > 0) {
                const curArmor = Math.max(0, Math.min(maxArmor, player.armorCharges || 0));
                const missingArmor = maxArmor - curArmor;
                const armorText = "ARMOR: " + "▮".repeat(curArmor) + "▯".repeat(missingArmor);

                ctx.font = 'bold 24px "VT323", monospace';
                ctx.fillStyle = '#ff9900';
                ctx.shadowColor = '#ff9900';
                ctx.fillText(armorText, 20, 105);

                if (curArmor < maxArmor && player.armorRechargeDuration > 0) {
                    const textW = ctx.measureText(armorText).width;
                    const barX = 20 + textW + 12;
                    const barY = 92;
                    const barW = 70;
                    const barH = 8;
                    const prog = Math.min(1, Math.max(0, player.armorRechargeTimer / player.armorRechargeDuration));

                    ctx.shadowBlur = 0;
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
                    ctx.fillRect(barX, barY, barW, barH);
                    ctx.fillStyle = '#ff9900';
                    ctx.fillRect(barX, barY, barW * prog, barH);
                }
            }
            ctx.restore();
        }

        ctx.textAlign = 'right';
        ctx.font = '20px "VT323", monospace';
        ctx.fillText(`HI-SCORE: ${this.highScore.toString().padStart(6, '0')}`, virtualW - 20, 40);

        if (this.game?.settings?.performance?.showFps) {
            ctx.save();
            ctx.fillStyle = '#88c8d0';
            ctx.font = '18px "VT323", monospace';
            ctx.textAlign = 'right';
            ctx.shadowBlur = 0;
            ctx.fillText(`FPS: ${this.game.fps || 60}`, virtualW - 20, 58);
            ctx.restore();
        }
        
        ctx.shadowBlur = 0;

        if (director) {
            const totalSeconds = Math.floor(director.gameTime / 1000);
            const mins = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
            const secs = (totalSeconds % 60).toString().padStart(2, '0');
            const timeStr = `${mins}:${secs}`;

            ctx.save();
            ctx.textAlign = 'center';
            
            let scale = 1;
            let alpha = 1;

            if (director.phaseChanged) {
                const pulse = Math.sin(Date.now() / 200) * 0.1;
                scale = 1.15 + pulse;
                alpha = 0.7 + Math.abs(Math.sin(Date.now() / 400) * 0.3);
            }

            ctx.translate(virtualW / 2, virtualH - 46);
            ctx.scale(scale, scale);
            ctx.globalAlpha = alpha;

            ctx.fillStyle = '#00ffcc';
            ctx.shadowBlur = 15 * scale;
            ctx.shadowColor = '#00ffcc';
            ctx.font = 'bold 30px "VT323", monospace';
            ctx.fillText(timeStr, 0, 0);

            ctx.font = '20px "VT323", monospace';
            ctx.globalAlpha = alpha * 0.7;
            ctx.fillText(director.getPhaseName().toUpperCase(), 0, 18);

            ctx.restore();

            // Whole-game progression bar (neon purple) below timer & wave name
            const lastWave = SPAWN_TIMELINE[SPAWN_TIMELINE.length - 1];
            const totalDuration = lastWave ? lastWave.end : 600;
            const waveProg = Math.min(1, Math.max(0, (director.gameTime / 1000) / totalDuration));
            const progW = 260;
            const progH = 5;
            const progX = virtualW / 2 - progW / 2;
            const progY = virtualH - 13;

            ctx.save();
            ctx.fillStyle = 'rgba(25, 8, 38, 0.85)';
            ctx.fillRect(progX, progY, progW, progH);
            if (waveProg > 0) {
                ctx.fillStyle = '#bc00ff';
                ctx.shadowBlur = 10;
                ctx.shadowColor = '#bc00ff';
                ctx.fillRect(progX, progY, progW * waveProg, progH);
            }
            ctx.restore();
        }

        this._drawHackHud(ctx, virtualW, virtualH);
        this._drawUltimateHud(ctx, virtualW, virtualH);
        this._drawEmpDisruptionHud(ctx, virtualW, virtualH);
        this._drawBossHud(ctx, virtualW);
        this._drawSynergyHud(ctx, virtualW);
        this._drawXpBar(ctx, virtualW);
        this._drawActiveBuffs(ctx, virtualW, virtualH);
        this._drawNotifications(ctx, virtualW, virtualH);
        this._drawAchievementToast(ctx, virtualW);

        ctx.restore();
    }

    _drawAchievementToast(ctx, virtualW) {
        if (!this.achievementToasts || this.achievementToasts.length === 0) return;
        const toast = this.achievementToasts[0];
        const elapsed = toast.maxTimer - toast.timer;
        const fadeIn = Math.min(1, elapsed / 250);
        const fadeOut = Math.min(1, toast.timer / 350);
        const alpha = Math.max(0, Math.min(1, Math.min(fadeIn, fadeOut)));

        const boxW = 360;
        const boxH = 74;
        const x = virtualW - boxW - 22;
        const y = 78 + (1 - fadeIn) * -18;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(8, 16, 22, 0.94)';
        ctx.fillRect(x, y, boxW, boxH);
        ctx.strokeStyle = '#ffcc00';
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = '#ffcc00';
        ctx.strokeRect(x, y, boxW, boxH);
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffcc00';
        ctx.font = 'bold 16px "VT323", monospace';
        ctx.textAlign = 'left';
        const tierLabel = toast.maxTier > 1 ? ` • TIER ${toast.tier}/${toast.maxTier}` : '';
        ctx.fillText(`ACHIEVEMENT UNLOCKED${tierLabel}`, x + 14, y + 20);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 22px "VT323", monospace';
        ctx.fillText(toast.name.toUpperCase(), x + 14, y + 43);

        ctx.fillStyle = '#99d8e0';
        ctx.font = '16px "VT323", monospace';
        let desc = toast.description || '';
        while (ctx.measureText(desc).width > boxW - 28 && desc.length > 6) {
            desc = desc.slice(0, -4) + '...';
        }
        ctx.fillText(desc, x + 14, y + 63);
        ctx.restore();
    }
}