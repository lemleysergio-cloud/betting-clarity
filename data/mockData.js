// =============================================
// BETTING CLARITY — MOCK DATA
// =============================================

export const bankroll = {
    current: 12500.75,
    netToday: 350.20,
    totalDeposits: 8200,
    totalWithdrawals: 20700.75,
    netProfit: 12500.75,
};

export const monthlyTrend = [
    { month: 'Sep', amount: 1200 },
    { month: 'Oct', amount: -400 },
    { month: 'Nov', amount: 5800 },
    { month: 'Dec', amount: 8200 },
    { month: 'Jan', amount: 18500 },
    { month: 'Feb', amount: 12500 },
];

export const platforms = [
    {
        id: 'draftkings',
        name: 'DraftKings',
        abbrev: 'DK',
        color: '#63A537',
        logo: '/logos/draftkings.png',
        deposits: 3200,
        withdrawals: 8400,
        netPnl: 5200,
        percent: 42,
    },
    {
        id: 'fanduel',
        name: 'FanDuel',
        abbrev: 'FD',
        color: '#0078FF',
        logo: '/logos/fanduel.png',
        deposits: 2800,
        withdrawals: 6100,
        netPnl: 3300,
        percent: 26,
    },
    {
        id: 'betmgm',
        name: 'BetMGM',
        abbrev: 'MG',
        color: '#C9A84C',
        logo: '/logos/betmgm.png',
        deposits: 1400,
        withdrawals: 4200,
        netPnl: 2800,
        percent: 22,
    },
    {
        id: 'caesars',
        name: 'Caesars',
        abbrev: 'CZ',
        color: '#C70000',
        logo: '/logos/caesars.png',
        deposits: 800,
        withdrawals: 2000,
        netPnl: 1200,
        percent: 10,
    },
];

export const promos = [
    {
        id: 1,
        platform: 'DraftKings',
        title: 'Profit Boost — NBA Parlays',
        description: '50% profit boost on any 3+ leg NBA parlay. Max boost $250. Opt-in required.',
        ev: '+$125 EV',
        expiry: 'Expires Feb 14',
        active: true,
    },
    {
        id: 2,
        platform: 'FanDuel',
        title: 'No Sweat First Bet',
        description: 'Place your first bet up to $1,000 risk-free. If it loses, get a bonus bet credit.',
        ev: '+$50 EV',
        expiry: 'Expires Feb 20',
        active: true,
    },
    {
        id: 3,
        platform: 'BetMGM',
        title: 'One Game Parlay Insurance',
        description: 'If your 4+ leg OGP loses by 1 leg, get up to $25 back as a free bet.',
        ev: '+$15 EV',
        expiry: 'Expires Feb 16',
        active: true,
    },
    {
        id: 4,
        platform: 'Caesars',
        title: 'Odds Boost — Super Bowl Props',
        description: 'Enhanced odds on select Super Bowl player props. Pre-selected markets.',
        ev: '+$40 EV',
        expiry: 'Expires Feb 9',
        active: false,
    },
    {
        id: 5,
        platform: 'DraftKings',
        title: 'Refer a Friend Bonus',
        description: 'Get $100 in bonus bets when your friend deposits $50+. Unlimited referrals.',
        ev: '+$100 EV',
        expiry: 'Ongoing',
        active: true,
    },
];

export const recentBets = [
    { id: 1, description: 'Chiefs ML vs Ravens', platform: 'DraftKings', amount: 500, outcome: 'win', date: 'Feb 10', odds: '-130' },
    { id: 2, description: 'Lakers -4.5 spread', platform: 'FanDuel', amount: -200, outcome: 'loss', date: 'Feb 9', odds: '-110' },
    { id: 3, description: 'Mahomes 300+ yds + TD parlay', platform: 'DraftKings', amount: 850, outcome: 'win', date: 'Feb 8', odds: '+340' },
    { id: 4, description: 'Celtics vs Bucks OVER 224', platform: 'BetMGM', amount: -150, outcome: 'loss', date: 'Feb 7', odds: '-105' },
    { id: 5, description: 'Djokovic ML + U 3.5 sets', platform: 'Caesars', amount: 320, outcome: 'win', date: 'Feb 6', odds: '+160' },
    { id: 6, description: '49ers +3 1H spread', platform: 'FanDuel', amount: 180, outcome: 'win', date: 'Feb 5', odds: '-115' },
    { id: 7, description: 'Nuggets ML 3-team parlay', platform: 'DraftKings', amount: -300, outcome: 'loss', date: 'Feb 4', odds: '+520' },
    { id: 8, description: 'Edwards 25+ pts prop', platform: 'BetMGM', amount: 250, outcome: 'win', date: 'Feb 3', odds: '+120' },
];

export const stats = {
    winRate: 72.3,
    winRateLastMonth: 56.6,
    totalBets: 148,
    bestStreak: 8,
    avgBetSize: 185,
    monthlyGoalPercent: 75,
    losses: {
        fees: { total: 2500, items: ['Platform Fees $1,200', 'Transaction Charges $800', 'Withdrawal Fees $500'] },
        badBets: { total: 7800, items: ['Failed Parlays $4,800', 'Tilt Bets $2,200', 'Poor Lines $800'] },
        misc: { total: 1700, items: ['Forgotten Bets $600', 'Subscriptions $400', 'Impulse Plays $700'] },
    },
    bestBet: {
        amount: 850,
        description: 'Mahomes 300+ yds + TD',
        date: 'Feb 8',
    },
};

export const transactions = [
    { type: 'withdrawal', desc: 'Chase → Checking', amount: 2500, date: 'Feb 10', platform: 'DraftKings' },
    { type: 'deposit', desc: 'Checking → DraftKings', amount: -500, date: 'Feb 8', platform: 'DraftKings' },
    { type: 'withdrawal', desc: 'Chase → Checking', amount: 1800, date: 'Feb 5', platform: 'FanDuel' },
    { type: 'deposit', desc: 'Checking → BetMGM', amount: -300, date: 'Feb 3', platform: 'BetMGM' },
    { type: 'withdrawal', desc: 'Chase → Checking', amount: 3200, date: 'Jan 30', platform: 'DraftKings' },
    { type: 'deposit', desc: 'Checking → FanDuel', amount: -400, date: 'Jan 28', platform: 'FanDuel' },
];
