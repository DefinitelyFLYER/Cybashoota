/**
 * SpawnTimeline.js
 * Wave + Subwave + Burst + Endless progression data.
 */
export const SPAWN_TIMELINE = [
    {
        id: 'wave_1',
        name: 'Warming Up',
        start: 0,
        end: 45,
        types: ['TRIANGLE', 'SENTRY'],
        rate: 520,
        hpMultiplier: 1.0,
        speedMultiplier: 1.0,
        xpDrop: { value: 10, color: '#ffff00' },
        subwaves: [
            { at: 0, until: 35, types: ['TRIANGLE'], rate: 520 },
            { at: 35, until: 45, types: ['TRIANGLE', 'SENTRY'], rate: 700, burst: { at: 36, count: 4, formation: 'flank', types: ['TRIANGLE'] } }
        ]
    },
    {
        id: 'wave_2',
        name: 'Volatile Swarm',
        start: 45,
        end: 80,
        types: ['SQUARE', 'TRIANGLE', 'HEXAGON'],
        rate: 650,
        hpMultiplier: 1.1,
        speedMultiplier: 1.0,
        xpDrop: { value: 14, color: '#ffff1a' },
        subwaves: [
            { at: 0, until: 18, types: ['SQUARE', 'TRIANGLE'], rate: 620, burst: { at: 2, count: 6, formation: 'ring', types: ['SQUARE'] } },
            { at: 18, until: 35, types: ['TRIANGLE', 'HEXAGON'], rate: 680 }
        ]
    },
    {
        id: 'wave_3',
        name: 'The Tanks Are Coming',
        start: 80,
        end: 135,
        types: ['HEXAGON', 'TRIANGLE', 'SENTRY'],
        rate: 720,
        hpMultiplier: 1.35,
        speedMultiplier: 0.95,
        xpDrop: { value: 26, color: '#ffff41' },
        subwaves: [
            { at: 0, until: 18, types: ['TRIANGLE', 'HEXAGON'], rate: 620 },
            { at: 18, until: 35, types: ['HEXAGON', 'SENTRY'], rate: 820, burst: { at: 20, count: 4, formation: 'cluster', types: ['HEXAGON'] } },
            { at: 35, until: 55, types: ['HEXAGON', 'TRIANGLE'], rate: 640 }
        ]
    },
    {
        id: 'wave_4',
        name: 'Dasher Blitz',
        start: 135,
        end: 195,
        types: ['TRIANGLE', 'DASHER'],
        rate: 300,
        hpMultiplier: 1.3,
        speedMultiplier: 1.05,
        xpDrop: { value: 18, color: '#ffff28' },
        boss: { at: 45, bossId: 'BOSS_WARDEN', hpScale: 1.0 },
        subwaves: [
            { at: 0, until: 15, types: ['TRIANGLE', 'DASHER'], rate: 340, burst: { at: 3, count: 8, formation: 'ring', types: ['TRIANGLE'] } },
            { at: 15, until: 40, types: ['TRIANGLE', 'DASHER', 'DASHER'], rate: 260 },
            { at: 40, until: 60, types: ['TRIANGLE', 'DASHER', 'SENTRY'], rate: 380 }
        ]
    },
    {
        id: 'wave_5',
        name: 'Data Breach: Outbreak',
        start: 195,
        end: 260,
        types: ['SQUARE', 'CIRCLE', 'GLITCHED', 'VIRUS'],
        rate: 460,
        hpMultiplier: 1.55,
        speedMultiplier: 1.2,
        xpDrop: { value: 28, color: '#ffff4d' },
        subwaves: [
            { at: 0, until: 30, types: ['CIRCLE', 'GLITCHED', 'VIRUS'], rate: 480, burst: { at: 4, count: 5, formation: 'flank', types: ['GLITCHED', 'VIRUS'] } },
            { at: 30, until: 65, types: ['SQUARE', 'CIRCLE', 'GLITCHED', 'VIRUS'], rate: 420 }
        ]
    },
    {
        id: 'wave_6',
        name: 'The Elite Vanguard',
        start: 260,
        end: 340,
        types: ['RHOMBUS', 'HEXAGON', 'SHIELD_BEARER', 'SPLITTER', 'EMP'],
        rate: 680,
        hpMultiplier: 2.1,
        speedMultiplier: 1.35,
        xpDrop: { value: 50, color: '#ffff8c' },
        boss: { at: 60, bossId: 'BOSS_PHANTOM', hpScale: 1.0 },
        subwaves: [
            { at: 0, until: 25, types: ['RHOMBUS', 'SHIELD_BEARER', 'HEXAGON'], rate: 760, burst: { at: 2, count: 5, formation: 'cluster', types: ['SHIELD_BEARER', 'RHOMBUS'] } },
            { at: 25, until: 55, types: ['SQUARE', 'RHOMBUS', 'SPLITTER', 'EMP'], rate: 620 },
            { at: 55, until: 80, types: ['RHOMBUS', 'DASHER', 'SPLITTER', 'SHIELD_BEARER'], rate: 680 }
        ]
    },
    {
        id: 'wave_7',
        name: 'System Collapse',
        start: 340,
        end: 450,
        types: ['TRIANGLE', 'SQUARE', 'DASHER', 'GLITCHED', 'VIRUS', 'SPLITTER', 'SHIELD_BEARER', 'EMP'],
        rate: 430,
        hpMultiplier: 3.1,
        speedMultiplier: 1.6,
        xpDrop: { value: 75, color: '#ffffab' },
        subwaves: [
            { at: 0, until: 35, types: ['TRIANGLE', 'DASHER', 'GLITCHED', 'VIRUS'], rate: 380, burst: { at: 5, count: 10, formation: 'ring', types: ['DASHER', 'TRIANGLE'] } },
            { at: 35, until: 75, types: ['SQUARE', 'HEXAGON', 'SPLITTER', 'SHIELD_BEARER', 'EMP'], rate: 500 },
            { at: 75, until: 110, types: ['RHOMBUS', 'GLITCHED', 'VIRUS', 'DASHER', 'SPLITTER'], rate: 400, burst: { at: 80, count: 8, formation: 'flank', types: ['GLITCHED', 'SPLITTER'] } }
        ]
    },
    {
        id: 'wave_8',
        name: 'Critical Overload',
        start: 450,
        end: 600,
        types: ['RHOMBUS', 'HEXAGON', 'SENTRY', 'EMP', 'SHIELD_BEARER', 'DASHER', 'GLITCHED', 'VIRUS', 'BOSS_WARDEN', 'BOSS_PHANTOM'],
        rate: 520,
        hpMultiplier: 4.5,
        speedMultiplier: 1.85,
        xpDrop: { value: 140, color: '#ffffff' },
        boss: { at: 90, bossId: 'BOSS_OVERMIND', hpScale: 1.15 },
        subwaves: [
            { at: 0, until: 45, types: ['RHOMBUS', 'SENTRY', 'EMP', 'SHIELD_BEARER'], rate: 560, burst: { at: 3, count: 8, formation: 'ring', types: ['RHOMBUS', 'EMP'] } },
            { at: 45, until: 90, types: ['DASHER', 'GLITCHED', 'VIRUS', 'SPLITTER', 'BOSS_WARDEN'], rate: 480 },
            { at: 90, until: 150, types: ['RHOMBUS', 'HEXAGON', 'SENTRY', 'SHIELD_BEARER', 'GLITCHED', 'BOSS_PHANTOM'], rate: 500 }
        ]
    }
];

export const ENDLESS_WAVE_DURATION = 60; // seconds per endless wave

export const ENDLESS_TEMPLATES = [
    {
        name: 'Endless: Swarm Surge',
        types: ['TRIANGLE', 'SQUARE', 'DASHER', 'SPLITTER', 'GLITCHED'],
        rate: 320,
        hpMultiplier: 1.0,
        speedMultiplier: 1.05,
        xpDrop: { value: 160, color: '#ff9900' },
        subwaves: [
            { at: 0, until: 30, types: ['TRIANGLE', 'DASHER', 'GLITCHED'], rate: 300, burst: { at: 4, count: 12, formation: 'ring', types: ['TRIANGLE', 'DASHER'] } },
            { at: 30, until: 60, types: ['SQUARE', 'SPLITTER', 'DASHER', 'VIRUS'], rate: 340, burst: { at: 35, count: 10, formation: 'flank', types: ['SPLITTER', 'GLITCHED'] } }
        ]
    },
    {
        name: 'Endless: Bullethell Protocol',
        types: ['SENTRY', 'RHOMBUS', 'EMP', 'SHIELD_BEARER', 'VIRUS'],
        rate: 440,
        hpMultiplier: 1.15,
        speedMultiplier: 1.0,
        xpDrop: { value: 190, color: '#ff4488' },
        subwaves: [
            { at: 0, until: 30, types: ['SENTRY', 'RHOMBUS', 'SHIELD_BEARER'], rate: 460, burst: { at: 3, count: 8, formation: 'ring', types: ['RHOMBUS', 'SENTRY'] } },
            { at: 30, until: 60, types: ['RHOMBUS', 'EMP', 'VIRUS', 'GLITCHED'], rate: 400, burst: { at: 32, count: 8, formation: 'cluster', types: ['EMP', 'SHIELD_BEARER'] } }
        ]
    },
    {
        name: 'Endless: Overlord Onslaught',
        types: ['HEXAGON', 'RHOMBUS', 'DASHER', 'GLITCHED', 'VIRUS', 'SPLITTER', 'SHIELD_BEARER', 'BOSS_WARDEN', 'BOSS_PHANTOM', 'BOSS_OVERMIND'],
        rate: 380,
        hpMultiplier: 1.25,
        speedMultiplier: 1.08,
        xpDrop: { value: 220, color: '#ff2255' },
        subwaves: [
            { at: 0, until: 30, types: ['HEXAGON', 'SHIELD_BEARER', 'GLITCHED', 'VIRUS', 'BOSS_WARDEN'], rate: 400, burst: { at: 5, count: 10, formation: 'flank', types: ['HEXAGON', 'GLITCHED'] } },
            { at: 30, until: 60, types: ['DASHER', 'RHOMBUS', 'SPLITTER', 'BOSS_PHANTOM', 'BOSS_OVERMIND'], rate: 350, burst: { at: 34, count: 12, formation: 'ring', types: ['DASHER', 'RHOMBUS'] } }
        ]
    }
];

export const ENDLESS_BOSS_ROTATION = ['BOSS_WARDEN', 'BOSS_PHANTOM', 'BOSS_OVERMIND'];
