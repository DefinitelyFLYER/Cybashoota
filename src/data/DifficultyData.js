export const DIFFICULTIES = {
    easy: {
        id: 'easy',
        name: 'EASY',
        subtitle: 'Relaxed Simulation',
        color: '#44ff88',
        hpMult: 0.65,
        speedMult: 0.85,
        spawnRateMult: 1.25,
        burstMult: 0.75,
        adaptiveWeight: 0.15,
        eliteChanceBonus: -0.04,
        enemyDamage: 1,
        bossDamage: 2,
        finalBossDamage: 3,
        xpMult: 0.9,
        quirks: false,
        description: 'Reduced enemy health, speed, and swarm density. Adaptive threat scaling is minimal - ideal for relaxed runs and experimenting with builds.'
    },
    normal: {
        id: 'normal',
        name: 'NORMAL',
        subtitle: 'Standard Protocol',
        color: '#00ffcc',
        hpMult: 1.0,
        speedMult: 1.0,
        spawnRateMult: 1.0,
        burstMult: 1.0,
        adaptiveWeight: 0.45,
        eliteChanceBonus: 0,
        enemyDamage: 2,
        bossDamage: 3,
        finalBossDamage: 5,
        xpMult: 1.0,
        quirks: false,
        description: 'The intended Cybashoota experience. Balanced wave pacing with moderate adaptive scaling as your build grows stronger.'
    },
    hard: {
        id: 'hard',
        name: 'HARD',
        subtitle: 'Overclocked Threat',
        color: '#ff9900',
        hpMult: 1.35,
        speedMult: 1.12,
        spawnRateMult: 0.82,
        burstMult: 1.3,
        adaptiveWeight: 0.75,
        eliteChanceBonus: 0.08,
        enemyDamage: 3,
        bossDamage: 4,
        finalBossDamage: 6,
        xpMult: 1.1,
        quirks: false,
        description: 'Tougher, faster enemies and denser wave bursts. Enemy scaling reacts aggressively when your build becomes too strong.'
    },
    challenged: {
        id: 'challenged',
        name: 'CHALLENGED',
        subtitle: 'Bullethell Override',
        color: '#ff2255',
        hpMult: 1.65,
        speedMult: 1.22,
        spawnRateMult: 0.65,
        burstMult: 1.6,
        adaptiveWeight: 1.1,
        eliteChanceBonus: 0.18,
        enemyDamage: 4,
        bossDamage: 5,
        finalBossDamage: 8,
        xpMult: 1.2,
        quirks: true,
        description: 'Maximum scaling and true bullethell chaos. Enemies gain extra quirks: multi-shot spreads, death-burst projectiles, faster dashes, and denser boss volleys.'
    }
};

export const DIFFICULTY_ORDER = ['easy', 'normal', 'hard', 'challenged'];

export function getDifficultyConfig(id = 'normal') {
    return DIFFICULTIES[id] || DIFFICULTIES.normal;
}
