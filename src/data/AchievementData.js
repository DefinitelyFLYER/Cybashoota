export const ACHIEVEMENT_CATEGORIES = [
    'ALL',
    'COMBAT',
    'BOSSES',
    'PROGRESSION',
    'BUILD',
    'CODEX',
    'SECRETS'
];

export const ACHIEVEMENTS = [
    // --- COMBAT ---
    {
        id: 'lifetime_kills',
        name: 'Exterminator',
        category: 'COMBAT',
        statKey: 'totalKills',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat your very first enemy.' },
            { tier: 2, target: 100, description: 'Defeat 100 enemies across all runs.' },
            { tier: 3, target: 1000, description: 'Defeat 1,000 enemies across all runs.' },
            { tier: 4, target: 5000, description: 'Defeat 5,000 enemies across all runs.' },
            { tier: 5, target: 25000, description: 'Defeat 25,000 enemies across all runs.' },
            { tier: 6, target: 100000, description: 'Defeat 100,000 enemies across all runs.' }
        ]
    },
    {
        id: 'single_run_damage',
        name: 'Overclocked Output',
        category: 'COMBAT',
        tiers: [
            { tier: 1, target: 25000, description: 'Deal 25,000 total damage in a single run.' },
            { tier: 2, target: 100000, description: 'Deal 100,000 total damage in a single run.' },
            { tier: 3, target: 500000, description: 'Deal 500,000 total damage in a single run.' },
            { tier: 4, target: 2000000, description: 'Deal 2,000,000 total damage in a single run.' }
        ]
    },
    {
        id: 'lifetime_damage',
        name: 'System Meltdown',
        category: 'COMBAT',
        statKey: 'totalDamage',
        tiers: [
            { tier: 1, target: 100000, description: 'Deal 100,000 damage across all runs.' },
            { tier: 2, target: 1000000, description: 'Deal 1,000,000 damage across all runs.' },
            { tier: 3, target: 5000000, description: 'Deal 5,000,000 damage across all runs.' },
            { tier: 4, target: 25000000, description: 'Deal 25,000,000 damage across all runs.' }
        ]
    },
    {
        id: 'overload_multikill',
        name: 'Mass Short-Circuit',
        category: 'COMBAT',
        tiers: [
            { tier: 1, target: 10, description: 'Defeat 10 enemies with a single Overload hack.' },
            { tier: 2, target: 20, description: 'Defeat 20 enemies with a single Overload hack.' },
            { tier: 3, target: 35, description: 'Defeat 35 enemies with a single Overload hack.' }
        ]
    },
    {
        id: 'scrapper',
        name: 'Cyber Recycler',
        category: 'COMBAT',
        statKey: 'totalScrapped',
        tiers: [
            { tier: 1, target: 5, description: 'Scrap 5 pieces of gear (Augments, Drones, or Hacks) across all runs.' },
            { tier: 2, target: 25, description: 'Scrap 25 pieces of gear across all runs.' },
            { tier: 3, target: 100, description: 'Scrap 100 pieces of gear across all runs.' },
            { tier: 4, target: 250, description: 'Scrap 250 pieces of gear across all runs.' }
        ]
    },

    // --- BOSSES ---
    {
        id: 'lifetime_bosses',
        name: 'Boss Hunter',
        category: 'BOSSES',
        statKey: 'totalBosses',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat your first Boss.' },
            { tier: 2, target: 10, description: 'Defeat 10 Bosses across all runs.' },
            { tier: 3, target: 30, description: 'Defeat 30 Bosses across all runs.' },
            { tier: 4, target: 75, description: 'Defeat 75 Bosses across all runs.' }
        ]
    },
    {
        id: 'slay_warden',
        name: 'Firewall Breacher',
        category: 'BOSSES',
        statKey: 'wardenKills',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat Firewall Warden.' },
            { tier: 2, target: 5, description: 'Defeat Firewall Warden 5 times.' },
            { tier: 3, target: 15, description: 'Defeat Firewall Warden 15 times.' }
        ]
    },
    {
        id: 'slay_phantom',
        name: 'Dereferenced',
        category: 'BOSSES',
        statKey: 'phantomKills',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat Null-Pointer.' },
            { tier: 2, target: 5, description: 'Defeat Null-Pointer 5 times.' },
            { tier: 3, target: 15, description: 'Defeat Null-Pointer 15 times.' }
        ]
    },
    {
        id: 'slay_overmind',
        name: 'Overmind Shutdown',
        category: 'BOSSES',
        statKey: 'overmindKills',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat Apex Overmind.' },
            { tier: 2, target: 5, description: 'Defeat Apex Overmind 5 times.' },
            { tier: 3, target: 15, description: 'Defeat Apex Overmind 15 times.' }
        ]
    },
    {
        id: 'slay_final_duo',
        name: 'Duo Breaker',
        category: 'BOSSES',
        statKey: 'finalDuoKills',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat the Final Duo (THE TITAN & PHANTOM).' },
            { tier: 2, target: 3, description: 'Defeat the Final Duo 3 times.' },
            { tier: 3, target: 10, description: 'Defeat the Final Duo 10 times.' }
        ]
    },
    {
        id: 'titanslayer',
        name: 'Titanslayer',
        category: 'BOSSES',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat Empowered THE TITAN in Phase 2 (slay PHANTOM first).' }
        ]
    },
    {
        id: 'stormbreaker',
        name: 'Stormbreaker',
        category: 'BOSSES',
        tiers: [
            { tier: 1, target: 1, description: 'Defeat Empowered PHANTOM in Phase 2 (slay THE TITAN first).' }
        ]
    },

    // --- PROGRESSION ---
    {
        id: 'clear_easy',
        name: 'Safe Boot',
        category: 'PROGRESSION',
        tiers: [{ tier: 1, target: 1, description: 'Finish the game on Easy difficulty.' }]
    },
    {
        id: 'clear_normal',
        name: 'Standard Protocol',
        category: 'PROGRESSION',
        tiers: [{ tier: 1, target: 1, description: 'Finish the game on Normal difficulty.' }]
    },
    {
        id: 'clear_hard',
        name: 'Hardwired',
        category: 'PROGRESSION',
        tiers: [{ tier: 1, target: 1, description: 'Finish the game on Hard difficulty.' }]
    },
    {
        id: 'unchallenged',
        name: 'UNCHALLENGED',
        category: 'PROGRESSION',
        tiers: [{ tier: 1, target: 1, description: 'Finish the game on CHALLENGED difficulty.' }]
    },
    {
        id: 'runs_completed',
        name: 'Veteran Runner',
        category: 'PROGRESSION',
        statKey: 'runsWon',
        tiers: [
            { tier: 1, target: 1, description: 'Complete 1 victorious run.' },
            { tier: 2, target: 5, description: 'Complete 5 victorious runs.' },
            { tier: 3, target: 15, description: 'Complete 15 victorious runs.' }
        ]
    },
    {
        id: 'endless_waves',
        name: 'Infinite Loop',
        category: 'PROGRESSION',
        tiers: [
            { tier: 1, target: 1, description: 'Reach Endless Wave #1.' },
            { tier: 2, target: 3, description: 'Reach Endless Wave #3.' },
            { tier: 3, target: 5, description: 'Reach Endless Wave #5.' },
            { tier: 4, target: 10, description: 'Reach Endless Wave #10.' },
            { tier: 5, target: 20, description: 'Reach Endless Wave #20.' }
        ]
    },
    {
        id: 'survive_time',
        name: 'Uptime',
        category: 'PROGRESSION',
        tiers: [
            { tier: 1, target: 300, description: 'Survive 5 minutes (05:00) in a single run.' },
            { tier: 2, target: 600, description: 'Survive 10 minutes (10:00) in a single run.' },
            { tier: 3, target: 900, description: 'Survive 15 minutes (15:00) in a single run.' },
            { tier: 4, target: 1500, description: 'Survive 25 minutes (25:00) in a single run.' },
            { tier: 5, target: 2400, description: 'Survive 40 minutes (40:00) in a single run.' }
        ]
    },
    {
        id: 'reach_level',
        name: 'Power Creep',
        category: 'PROGRESSION',
        tiers: [
            { tier: 1, target: 10, description: 'Reach Level 10 in a single run.' },
            { tier: 2, target: 20, description: 'Reach Level 20 in a single run.' },
            { tier: 3, target: 30, description: 'Reach Level 30 in a single run.' },
            { tier: 4, target: 45, description: 'Reach Level 45 in a single run.' },
            { tier: 5, target: 60, description: 'Reach Level 60 in a single run.' }
        ]
    },

    // --- BUILD ---
    {
        id: 'synergies_in_run',
        name: 'Synergist',
        category: 'BUILD',
        tiers: [
            { tier: 1, target: 1, description: 'Activate 1 Synergy in a single run.' },
            { tier: 2, target: 3, description: 'Activate 3 Synergies in a single run.' },
            { tier: 3, target: 5, description: 'Activate 5 Synergies in a single run.' },
            { tier: 4, target: 8, description: 'Activate 8 Synergies in a single run.' }
        ]
    },
    {
        id: 'active_drones',
        name: 'Swarm Commander',
        category: 'BUILD',
        tiers: [
            { tier: 1, target: 2, description: 'Control 2 active Drones at once.' },
            { tier: 2, target: 3, description: 'Control 3 active Drones at once.' },
            { tier: 3, target: 4, description: 'Control 4 active Drones at once.' }
        ]
    },
    {
        id: 'independent_assault',
        name: 'Smart Salvo',
        category: 'BUILD',
        tiers: [
            { tier: 1, target: 1, description: 'Acquire independent_projectiles.exe for your Assault Drone.' }
        ]
    },
    {
        id: 'augment_fuser',
        name: 'Mk.III Engineer',
        category: 'BUILD',
        statKey: 'totalFused',
        tiers: [
            { tier: 1, target: 1, description: 'Fuse an Augment to a higher tier.' },
            { tier: 2, target: 10, description: 'Fuse Augments 10 times across all runs.' },
            { tier: 3, target: 30, description: 'Fuse Augments 30 times across all runs.' }
        ]
    },
    {
        id: 'forge_crafter',
        name: 'Forge Master',
        category: 'BUILD',
        statKey: 'totalForged',
        tiers: [
            { tier: 1, target: 1, description: 'Craft an Augment at a Cyber-Forge terminal.' },
            { tier: 2, target: 10, description: 'Craft 10 Augments at Cyber-Forge terminals across all runs.' },
            { tier: 3, target: 30, description: 'Craft 30 Augments at Cyber-Forge terminals across all runs.' }
        ]
    },
    {
        id: 'full_mk3',
        name: 'Peak Chrome',
        category: 'BUILD',
        tiers: [
            { tier: 1, target: 1, description: 'Equip Mk.III Augments in all 4 body slots in a single run.' }
        ]
    },
    {
        id: 'set_striker',
        name: 'Apex Striker',
        category: 'BUILD',
        tiers: [{ tier: 1, target: 1, description: 'Complete a 4-piece STRIKER Augment set.' }]
    },
    {
        id: 'set_titan',
        name: 'Living Fortress',
        category: 'BUILD',
        tiers: [{ tier: 1, target: 1, description: 'Complete a 4-piece TITAN Augment set.' }]
    },
    {
        id: 'set_ghost',
        name: 'Phantom Protocol',
        category: 'BUILD',
        tiers: [{ tier: 1, target: 1, description: 'Complete a 4-piece GHOST Augment set.' }]
    },
    {
        id: 'set_netrunner',
        name: 'Root Access',
        category: 'BUILD',
        tiers: [{ tier: 1, target: 1, description: 'Complete a 4-piece NETRUNNER Augment set.' }]
    },

    // --- CODEX ---
    {
        id: 'codex_enemies',
        name: 'Field Analyst',
        category: 'CODEX',
        tiers: [
            { tier: 1, target: 4, description: 'Discover 4 enemies in the Codex.' },
            { tier: 2, target: 10, description: 'Discover 10 enemies in the Codex.' },
            { tier: 3, target: 17, description: 'Discover all 17 enemies & bosses in the Codex.' }
        ]
    },
    {
        id: 'codex_synergies',
        name: 'Theorycrafter',
        category: 'CODEX',
        tiers: [
            { tier: 1, target: 10, description: 'Discover 10 Synergies in the Codex.' },
            { tier: 2, target: 25, description: 'Discover 25 Synergies in the Codex.' },
            { tier: 3, target: 40, description: 'Discover all 40 Synergies in the Codex.' }
        ]
    },

    // --- SECRETS ---
    {
        id: 'undecided',
        name: 'Undecided',
        category: 'SECRETS',
        secret: true,
        tiers: [
            { tier: 1, target: 1, description: 'Reach a full Mk.III Augment build, then scrap or overwrite all 4 slots into a new full Mk.III build in the same run.' }
        ]
    },
    {
        id: 'scrap_hoarder',
        name: 'Scrap Baron',
        category: 'SECRETS',
        secret: true,
        tiers: [
            { tier: 1, target: 100, description: 'Hold 100 or more Cyber-Scrap at once in a single run.' }
        ]
    },
    {
        id: 'close_call',
        name: 'On Borrowed Time',
        category: 'SECRETS',
        secret: true,
        tiers: [
            { tier: 1, target: 1, description: 'Defeat any Boss while at 1 HP remaining.' }
        ]
    },
    {
        id: 'boom_victim',
        name: 'Hugging Cubes',
        category: 'SECRETS',
        secret: true,
        tiers: [
            { tier: 1, target: 1, description: 'Get defeated by a Bomber (SQUARE).' }
        ]
    },
    {
        id: 'beam_victim',
        name: 'Vaporized',
        category: 'SECRETS',
        secret: true,
        tiers: [
            { tier: 1, target: 1, description: 'Get defeated by THE TITAN.' }
        ]
    }
];

export function getAchievementById(id) {
    return ACHIEVEMENTS.find(a => a.id === id) || null;
}

export function getTotalAchievementTiers() {
    return ACHIEVEMENTS.reduce((sum, a) => sum + a.tiers.length, 0);
}
