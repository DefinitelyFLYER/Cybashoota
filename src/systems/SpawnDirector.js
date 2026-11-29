import {
    SPAWN_TIMELINE,
    ENDLESS_WAVE_DURATION,
    ENDLESS_TEMPLATES,
    ENDLESS_BOSS_ROTATION
} from '../data/SpawnTimeline.js';
import { getDifficultyConfig } from '../data/DifficultyData.js';

export default class SpawnDirector {
    constructor() {
        this.gameTime = 0;
        this.currentPhase = null;
        this.currentWaveId = null;
        this.isEndless = false;
        this.endlessWaveNumber = 0;
        this.phaseChanged = false;
        this.phaseTimer = 0;
        this.victoryTriggered = false;
        this.finalBossSpawned = false;
        this.finalBossDefeated = false;
        this.endlessStartSec = null;
        this._triggeredBossWaves = new Set();
        this._triggeredBursts = new Set();
    }

    init(game) {
        this.game = game;
    }

    reset() {
        this.gameTime = 0;
        this.currentPhase = null;
        this.currentWaveId = null;
        this.isEndless = false;
        this.endlessWaveNumber = 0;
        this.phaseChanged = false;
        this.phaseTimer = 0;
        this.victoryTriggered = false;
        this.finalBossSpawned = false;
        this.finalBossDefeated = false;
        this.endlessStartSec = null;
        this._triggeredBossWaves.clear();
        this._triggeredBursts.clear();
    }

    getPlayerPowerExcess(seconds) {
        const player = this.game?.getModule('player');
        if (!player) return 0;

        const dmg = player.getStat ? player.getStat('damage') : 1;
        const count = player.getStat ? player.getStat('projectileCount') : 1;
        const fireRate = Math.max(40, player.getStat ? player.getStat('fireRate') : 400);
        const dpsFactor = (dmg * count * (400 / fireRate));

        const droneMgr = this.game.getModule('drones');
        const drones = droneMgr?.drones?.length || 0;

        const synMgr = this.game.getModule('synergies');
        const synergies = synMgr?.activeSynergies?.size || 0;

        const augMgr = this.game.getModule('augments');
        let augmentTiers = 0;
        if (augMgr?.slots) {
            for (const s of Object.values(augMgr.slots)) {
                if (s) augmentTiers += (s.tier || 1);
            }
        }

        const rawPower = Math.log2(1 + dpsFactor) * 0.7 + drones * 0.55 + synergies * 0.8 + augmentTiers * 0.35 + (player.level || 1) * 0.12;
        const expectedPower = 1.4 + (seconds / 60) * 0.9;
        return Math.max(0, Math.min(3.0, (rawPower - expectedPower) * 0.45));
    }

    onFinalBossDefeated() {
        if (this.finalBossDefeated) return;
        this.finalBossDefeated = true;
        this.victoryTriggered = true;
        this.endlessStartSec = this.gameTime / 1000;
        this.game?.triggerVictoryModal?.();
    }

    _resolveWave(seconds) {
        const safeSec = Math.max(0, seconds);
        const scripted = SPAWN_TIMELINE.find(w => safeSec >= w.start && safeSec < w.end);
        if (scripted) {
            this.isEndless = false;
            this.endlessWaveNumber = 0;
            return scripted;
        }

        const lastWave = SPAWN_TIMELINE[SPAWN_TIMELINE.length - 1];
        const scriptedEnd = lastWave ? lastWave.end : 600;

        if (!this.finalBossDefeated && safeSec >= scriptedEnd) {
            this.isEndless = false;
            this.endlessWaveNumber = 0;
            return {
                id: 'final_boss_showdown',
                name: 'FINAL DUO: THE TITAN & PHANTOM',
                start: scriptedEnd,
                end: scriptedEnd + 999999,
                types: lastWave ? lastWave.types : ['TRIANGLE', 'RHOMBUS', 'GLITCHED'],
                rate: lastWave ? Math.max(350, lastWave.rate) : 500,
                hpMultiplier: lastWave ? lastWave.hpMultiplier : 4.5,
                speedMultiplier: lastWave ? lastWave.speedMultiplier : 1.85,
                xpDrop: lastWave ? lastWave.xpDrop : { value: 140, color: '#ffffff' },
                subwaves: null,
                boss: null
            };
        }

        const endlessAnchor = this.endlessStartSec ?? scriptedEnd;
        const endlessElapsed = Math.max(0, seconds - endlessAnchor);
        const endlessIndex = Math.floor(endlessElapsed / ENDLESS_WAVE_DURATION);
        const template = ENDLESS_TEMPLATES[endlessIndex % ENDLESS_TEMPLATES.length];

        this.isEndless = true;
        this.endlessWaveNumber = endlessIndex + 1;

        const baseHp = lastWave ? lastWave.hpMultiplier : 4.5;
        const baseSpd = lastWave ? lastWave.speedMultiplier : 1.85;
        const waveStart = endlessAnchor + endlessIndex * ENDLESS_WAVE_DURATION;

        const bossIdx = Math.floor(endlessIndex / 2);
        const hasBoss = endlessIndex % 2 === 1;

        return {
            id: `endless_${endlessIndex + 1}`,
            name: `${template.name} #${endlessIndex + 1}`,
            start: waveStart,
            end: waveStart + ENDLESS_WAVE_DURATION,
            types: template.types,
            rate: Math.max(120, Math.round(template.rate * Math.pow(0.95, endlessIndex))),
            hpMultiplier: baseHp * 1.15 * Math.pow(1.22, endlessIndex) * template.hpMultiplier,
            speedMultiplier: Math.min(2.8, baseSpd + endlessIndex * 0.06) * template.speedMultiplier,
            xpDrop: template.xpDrop,
            subwaves: template.subwaves,
            boss: hasBoss
                ? {
                    at: 10,
                    bossId: ENDLESS_BOSS_ROTATION[bossIdx % ENDLESS_BOSS_ROTATION.length],
                    hpScale: 1.25 + endlessIndex * 0.35
                }
                : null
        };
    }

    update(deltaTime) {
        this.gameTime += deltaTime;
        const seconds = this.gameTime / 1000;
        const diff = getDifficultyConfig(this.game?.difficulty);
        const enemyMgr = this.game.getModule('enemies');

        const wave = this._resolveWave(seconds);
        const waveTime = Math.max(0, seconds - wave.start);

        const achMgr = this.game?.getModule('achievements');
        if (achMgr) {
            achMgr.checkProgress('survive_time', Math.floor(seconds));
            if (this.isEndless && this.endlessWaveNumber > 0) {
                achMgr.checkProgress('endless_waves', this.endlessWaveNumber);
            }
        }

        if (wave.id === 'final_boss_showdown' && !this.finalBossSpawned && enemyMgr) {
            this.finalBossSpawned = true;
            if (typeof enemyMgr.spawnFinalBossDuo === 'function') {
                enemyMgr.spawnFinalBossDuo(diff.hpMult);
            }
        }

        const powerExcess = this.getPlayerPowerExcess(seconds);
        const adaptiveHpMult = 1 + powerExcess * 0.55 * diff.adaptiveWeight;
        const adaptiveRateMult = 1 / (1 + powerExcess * 0.25 * diff.adaptiveWeight);
        const adaptiveBurstBonus = Math.floor(powerExcess * 2 * diff.adaptiveWeight);

        // Active subwave inside current wave
        let activeSubwave = null;
        if (Array.isArray(wave.subwaves)) {
            for (const sw of wave.subwaves) {
                if (waveTime >= sw.at && waveTime < sw.until) {
                    activeSubwave = sw;
                }
            }
        }

        const effectiveRate = Math.max(
            90,
            Math.round((activeSubwave?.rate || wave.rate) * diff.spawnRateMult * adaptiveRateMult)
        );
        const effectivePhase = {
            ...wave,
            types: activeSubwave?.types || wave.types,
            rate: effectiveRate,
            hpMultiplier: wave.hpMultiplier * (activeSubwave?.hpMultiplier || 1) * diff.hpMult * adaptiveHpMult,
            speedMultiplier: Math.min(3.0, wave.speedMultiplier * (activeSubwave?.speedMultiplier || 1) * diff.speedMult)
        };

        this.currentPhase = effectivePhase;
        if (enemyMgr) {
            enemyMgr.spawnRate = effectivePhase.rate;
            enemyMgr.activePhase = effectivePhase;
        }

        // Trigger subwave bursts & wave boss after currentPhase is active
        if (Array.isArray(wave.subwaves)) {
            for (let i = 0; i < wave.subwaves.length; i++) {
                const sw = wave.subwaves[i];
                if (sw.burst && waveTime >= sw.burst.at) {
                    const burstKey = `${wave.id}_sw${i}`;
                    if (!this._triggeredBursts.has(burstKey)) {
                        this._triggeredBursts.add(burstKey);
                        if (enemyMgr && typeof enemyMgr.spawnGroup === 'function') {
                            const count = Math.max(2, Math.round((sw.burst.count + adaptiveBurstBonus) * diff.burstMult));
                            enemyMgr.spawnGroup(sw.burst, count);
                        }
                    }
                }
            }
        }

        // Boss trigger tied to wave
        if (wave.boss && waveTime >= wave.boss.at && !this._triggeredBossWaves.has(wave.id)) {
            this._triggeredBossWaves.add(wave.id);
            if (enemyMgr && typeof enemyMgr.spawnBoss === 'function') {
                enemyMgr.spawnBoss(wave.boss.bossId, (wave.boss.hpScale || 1) * diff.hpMult);
            }
        }

        if (this.phaseChanged) {
            this.phaseTimer += deltaTime;
            if (this.phaseTimer > 5000) {
                this.phaseChanged = false;
            }
        }

        if (wave.id !== this.currentWaveId) {
            if (this.currentWaveId !== null) {
                this.phaseChanged = true;
                this.phaseTimer = 0;
            }
            this.currentWaveId = wave.id;
        }
    }

    getPhaseName() {
        return this.currentPhase ? this.currentPhase.name : 'Unknown Wave';
    }
}
