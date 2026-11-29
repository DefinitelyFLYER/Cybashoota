import { ACHIEVEMENTS, getAchievementById, getTotalAchievementTiers } from '../data/AchievementData.js';

const STORAGE_KEY = 'cyberpunk_achievements_v1';

export default class AchievementManager {
    constructor() {
        this.game = null;
        this.unlocked = {};
        this.stats = {
            totalKills: 0,
            totalDamage: 0,
            totalScrapped: 0,
            totalFused: 0,
            totalForged: 0,
            totalBosses: 0,
            wardenKills: 0,
            phantomKills: 0,
            overmindKills: 0,
            finalDuoKills: 0,
            runsWon: 0
        };
        this.runUnlockedThisRun = [];
        this._load();
    }

    init(game) {
        this.game = game;
    }

    reset() {
        this.runUnlockedThisRun = [];
    }

    _load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return;
            const parsed = JSON.parse(raw);
            if (parsed.unlocked && typeof parsed.unlocked === 'object') {
                this.unlocked = { ...parsed.unlocked };
            }
            if (parsed.stats && typeof parsed.stats === 'object') {
                this.stats = { ...this.stats, ...parsed.stats };
            }
        } catch (err) {
            console.warn('Could not load achievements:', err);
        }
    }

    _save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                unlocked: this.unlocked,
                stats: this.stats
            }));
        } catch (err) {
            console.warn('Could not save achievements:', err);
        }
    }

    resetAll() {
        this.unlocked = {};
        Object.keys(this.stats).forEach(k => { this.stats[k] = 0; });
        this.runUnlockedThisRun = [];
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (err) {
            console.warn('Could not clear achievements:', err);
        }
    }

    getUnlockedTier(id) {
        return this.unlocked[id] || 0;
    }

    getProgressValue(achievement) {
        if (!achievement) return 0;
        if (achievement.statKey) {
            return this.stats[achievement.statKey] || 0;
        }
        return this.getUnlockedTier(achievement.id) >= 1 ? achievement.tiers[0].target : 0;
    }

    getCounts() {
        let unlockedTiers = 0;
        let completedAchievements = 0;
        for (const a of ACHIEVEMENTS) {
            const t = this.getUnlockedTier(a.id);
            unlockedTiers += Math.min(t, a.tiers.length);
            if (t >= a.tiers.length) completedAchievements++;
        }
        return {
            unlockedTiers,
            totalTiers: getTotalAchievementTiers(),
            completedAchievements,
            totalAchievements: ACHIEVEMENTS.length
        };
    }

    checkProgress(id, value) {
        const def = getAchievementById(id);
        if (!def) return 0;

        const prevTier = this.getUnlockedTier(id);
        let newTier = prevTier;
        for (const t of def.tiers) {
            if (value >= t.target && t.tier > newTier) {
                newTier = t.tier;
            }
        }

        if (newTier > prevTier) {
            this.unlocked[id] = newTier;
            this._save();
            for (let tierNum = prevTier + 1; tierNum <= newTier; tierNum++) {
                const tierDef = def.tiers.find(t => t.tier === tierNum);
                const entry = {
                    id: def.id,
                    name: def.name,
                    tier: tierNum,
                    maxTier: def.tiers.length,
                    category: def.category,
                    description: tierDef?.description || ''
                };
                this.runUnlockedThisRun.push(entry);
                const ui = this.game?.getModule('ui');
                if (ui && typeof ui.queueAchievementToast === 'function') {
                    ui.queueAchievementToast(entry);
                }
            }
            const audio = this.game?.getModule('audio');
            if (audio) audio.play('synergy');
        }
        return newTier;
    }

    unlock(id) {
        return this.checkProgress(id, 1);
    }

    incrementStat(statKey, amount = 1, achievementId = null) {
        if (!(statKey in this.stats)) {
            this.stats[statKey] = 0;
        }
        this.stats[statKey] += amount;
        if (achievementId) {
            this.checkProgress(achievementId, this.stats[statKey]);
        } else {
            this._save();
        }
    }

    syncCodexAchievements() {
        const codex = this.game?.getModule('codex');
        if (!codex) return;
        const counts = codex.getCounts();
        this.checkProgress('codex_enemies', counts.enemies.found);
        this.checkProgress('codex_synergies', counts.synergies.found);
    }
}
