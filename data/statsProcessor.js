import { PlaidService } from '../services/plaid.js';

export async function getStatsData() {
    const isConnected = await PlaidService.isConnected();
    if (!isConnected) {
        return {
            totalDeposited: 0,
            totalWithdrawn: 0,
            netProfit: 0,
            roi: '0.0',
            transactions: [],
            platforms: []
        };
    }

    // Fetch all transactions
    const data = await PlaidService.getTransactions(undefined, true);
    const txs = data.transactions || [];

    let totalDeposited = 0;
    let totalWithdrawn = 0;
    const platformStats = {};

    txs.forEach(tx => {
        const amount = tx.amount;
        // Logic: Plaid positive = money out (Deposit), negative = money in (Withdrawal)
        // But we want to track user's perspective:
        // Deposit = Cost (-)
        // Withdrawal = Gain (+)

        const platformName = getPlatformName(tx.name);

        if (!platformStats[platformName]) {
            platformStats[platformName] = {
                id: platformName.toLowerCase().replace(/\s/g, ''),
                name: platformName,
                deposits: 0,
                withdrawals: 0,
                netPnl: 0,
                color: getPlatformColor(platformName),
                logo: null, // Let UI handle icon/emoji
                icon: getPlatformIcon(platformName)
            };
        }

        if (amount > 0) {
            // Money leaving bank -> Deposit to Platform
            totalDeposited += amount;
            platformStats[platformName].deposits += amount;
            platformStats[platformName].netPnl -= amount;
        } else {
            // Money entering bank -> Withdrawal from Platform
            const absAmount = Math.abs(amount);
            totalWithdrawn += absAmount;
            platformStats[platformName].withdrawals += absAmount;
            platformStats[platformName].netPnl += absAmount;
        }
    });

    const netProfit = totalWithdrawn - totalDeposited;
    const roi = totalDeposited > 0 ? ((netProfit / totalDeposited) * 100).toFixed(1) : '0.0';

    const platformsArray = Object.values(platformStats).sort((a, b) => b.netPnl - a.netPnl);
    const totalVolume = platformsArray.reduce((sum, p) => sum + Math.abs(p.netPnl), 0);

    platformsArray.forEach(p => {
        p.percent = totalVolume > 0 ? Math.round((Math.abs(p.netPnl) / totalVolume) * 100) : 0;
    });

    return {
        totalDeposited,
        totalWithdrawn,
        netProfit,
        roi,
        transactions: txs,
        platforms: platformsArray
    };
}

function getPlatformName(name) {
    if (!name) return 'Other';
    const lower = name.toLowerCase();
    if (lower.includes('draftkings')) return 'DraftKings';
    if (lower.includes('fanduel')) return 'FanDuel';
    if (lower.includes('mgm')) return 'BetMGM';
    if (lower.includes('caesars') || lower.includes('william hill')) return 'Caesars';
    if (lower.includes('bet365')) return 'Bet365';
    if (lower.includes('rivers') || lower.includes('sugarhouse')) return 'BetRivers';
    if (lower.includes('fanatics') || lower.includes('pointsbet')) return 'Fanatics';
    if (lower.includes('espn') || lower.includes('penn national')) return 'ESPN BET';
    if (lower.includes('prizepicks')) return 'PrizePicks';
    if (lower.includes('underdog')) return 'Underdog';
    return 'Other';
}

function getPlatformColor(name) {
    switch (name) {
        case 'DraftKings': return '#53d337';
        case 'FanDuel': return '#1493ff';
        case 'BetMGM': return '#d4af37';
        case 'Caesars': return '#e6b71e';
        case 'Bet365': return '#127b3c';
        case 'Fanatics': return '#1b1f3b';
        case 'ESPN BET': return '#d00a10';
        default: return '#8f9e96';
    }
}

function getPlatformIcon(name) {
    switch (name) {
        case 'DraftKings': return '👑';
        case 'FanDuel': return '🛡️';
        case 'BetMGM': return '🦁';
        case 'Caesars': return '🏛️';
        case 'Bet365': return '🟢';
        case 'Fanatics': return '🧢';
        case 'ESPN BET': return '📺';
        case 'PrizePicks': return '🎯';
        case 'Underdog': return '🐶';
        default: return '🎲';
    }
}
