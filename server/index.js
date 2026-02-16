// =============================================
// BETTING CLARITY — PLAID BACKEND SERVER
// =============================================
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';

const app = express();
app.use(cors());
app.use(express.json());

// ── Plaid Client Setup ──
const plaidConfig = new Configuration({
    basePath: PlaidEnvironments[process.env.PLAID_ENV || 'sandbox'],
    baseOptions: {
        headers: {
            'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID,
            'PLAID-SECRET': process.env.PLAID_SECRET,
        },
    },
});

console.log('--- Plaid Config ---');
console.log('Env:', process.env.PLAID_ENV);
console.log('Client ID:', process.env.PLAID_CLIENT_ID ? 'Loaded ✅' : 'Missing ❌');
console.log('Secret:', process.env.PLAID_SECRET ? 'Loaded ✅' : 'Missing ❌');

const plaidClient = new PlaidApi(plaidConfig);

// ── In-Memory Storage (replace with DB in production) ──
// Maps user IDs to their Plaid access tokens and item IDs
const userTokens = new Map();

// Known betting platform merchant patterns for transaction filtering
const BETTING_PLATFORMS = [
    'draftkings', 'fanduel', 'betmgm', 'caesars', 'bet365',
    'pointsbet', 'barstool', 'wynn', 'unibet', 'betrivers',
    'bovada', 'mybookie', 'betonline', 'prizepicks', 'underdog',
    'hard rock', 'espn bet', 'fanatics',
];

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ENDPOINT 1: Create a Link Token
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
app.post('/api/plaid/create-link-token', async (req, res) => {
    try {
        const { userId = 'default-user' } = req.body;

        const response = await plaidClient.linkTokenCreate({
            user: { client_user_id: userId },
            client_name: 'Betting Clarity',
            products: [Products.Transactions],
            country_codes: [CountryCode.Us],
            language: 'en',
        });

        res.json({ link_token: response.data.link_token });
    } catch (error) {
        console.error('Error creating link token:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to create link token',
            details: error.response?.data?.error_message || error.message,
        });
    }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ENDPOINT 2: Exchange Public Token for Access Token
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
app.post('/api/plaid/exchange-token', async (req, res) => {
    try {
        const { public_token, userId = 'default-user' } = req.body;

        if (!public_token) {
            return res.status(400).json({ error: 'public_token is required' });
        }

        const response = await plaidClient.itemPublicTokenExchange({
            public_token,
        });

        const { access_token, item_id } = response.data;

        // Store the access token (in production, encrypt & store in DB)
        userTokens.set(userId, { access_token, item_id });

        console.log(`✅ Bank connected for user: ${userId} (item: ${item_id})`);

        res.json({ success: true, item_id });
    } catch (error) {
        console.error('Error exchanging token:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to exchange token',
            details: error.response?.data?.error_message || error.message,
        });
    }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ENDPOINT 3: Get Transactions
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
app.get('/api/plaid/transactions', async (req, res) => {
    try {
        const userId = req.query.userId || 'default-user';
        const filterBetting = req.query.filterBetting !== 'false'; // default: true
        const userToken = userTokens.get(userId);

        if (!userToken) {
            return res.status(404).json({ error: 'No bank connected for this user. Connect via Plaid Link first.' });
        }

        // Use transactions/sync for incremental updates
        let allTransactions = [];
        let hasMore = true;
        let cursor = userToken.cursor || undefined;

        while (hasMore) {
            const response = await plaidClient.transactionsSync({
                access_token: userToken.access_token,
                cursor,
                count: 500,
            });

            const data = response.data;
            allTransactions = allTransactions.concat(data.added);
            cursor = data.next_cursor;
            hasMore = data.has_more;
        }

        // Save cursor for next incremental sync
        userToken.cursor = cursor;

        // Optionally filter to betting-related transactions
        let transactions = allTransactions;

        // INJECT MOCK DATA FOR SANDBOX MODE
        if (process.env.PLAID_ENV === 'sandbox') {
            const mockBettingTxns = [
                // Recent activity (today/yesterday)
                { transaction_id: 'mock-1', date: new Date().toISOString().split('T')[0], name: 'DraftKings', merchant_name: 'DraftKings', amount: 50.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-2', date: new Date(Date.now() - 86400000).toISOString().split('T')[0], name: 'FanDuel Sportsbook', merchant_name: 'FanDuel', amount: -120.00, pending: false, personal_finance_category: { primary: 'INCOME' } },
                { transaction_id: 'mock-3', date: new Date(Date.now() - 172800000).toISOString().split('T')[0], name: 'BetMGM', merchant_name: 'BetMGM', amount: 25.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },

                // Expanding history to force scroll
                { transaction_id: 'mock-4', date: new Date(Date.now() - 3 * 86400000).toISOString().split('T')[0], name: 'Caesars Sportsbook', merchant_name: 'Caesars', amount: 100.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-5', date: new Date(Date.now() - 4 * 86400000).toISOString().split('T')[0], name: 'DraftKings', merchant_name: 'DraftKings', amount: -200.00, pending: false, personal_finance_category: { primary: 'INCOME' } },
                { transaction_id: 'mock-6', date: new Date(Date.now() - 5 * 86400000).toISOString().split('T')[0], name: 'FanDuel', merchant_name: 'FanDuel', amount: 50.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-7', date: new Date(Date.now() - 6 * 86400000).toISOString().split('T')[0], name: 'BetMGM', merchant_name: 'BetMGM', amount: 50.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-8', date: new Date(Date.now() - 7 * 86400000).toISOString().split('T')[0], name: 'PrizePicks', merchant_name: 'PrizePicks', amount: 20.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-9', date: new Date(Date.now() - 8 * 86400000).toISOString().split('T')[0], name: 'Underdog Fantasy', merchant_name: 'Underdog', amount: 20.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-10', date: new Date(Date.now() - 9 * 86400000).toISOString().split('T')[0], name: 'DraftKings', merchant_name: 'DraftKings', amount: -50.00, pending: false, personal_finance_category: { primary: 'INCOME' } },
                { transaction_id: 'mock-11', date: new Date(Date.now() - 10 * 86400000).toISOString().split('T')[0], name: 'FanDuel', merchant_name: 'FanDuel', amount: 100.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
                { transaction_id: 'mock-12', date: new Date(Date.now() - 11 * 86400000).toISOString().split('T')[0], name: 'Caesars', merchant_name: 'Caesars', amount: -150.00, pending: false, personal_finance_category: { primary: 'INCOME' } },
                { transaction_id: 'mock-13', date: new Date(Date.now() - 12 * 86400000).toISOString().split('T')[0], name: 'BetRivers', merchant_name: 'BetRivers', amount: 50.00, pending: false, personal_finance_category: { primary: 'ENTERTAINMENT' } },
            ];
            // Merge mock data with real data (if any)
            allTransactions = [...mockBettingTxns, ...allTransactions];
            transactions = allTransactions; // Reset to full list including mocks
        }

        if (filterBetting) {
            transactions = allTransactions.filter(txn => {
                const name = (txn.merchant_name || txn.name || '').toLowerCase();
                return BETTING_PLATFORMS.some(platform => name.includes(platform));
            });
        }

        // Format response
        const formatted = transactions.map(txn => ({
            id: txn.transaction_id,
            date: txn.date,
            name: txn.merchant_name || txn.name,
            amount: txn.amount,
            // Plaid: positive = money leaving account (deposit to platform)
            //        negative = money entering account (withdrawal from platform)
            type: txn.amount > 0 ? 'deposit' : 'withdrawal',
            category: txn.personal_finance_category?.primary || txn.category?.[0] || 'Other',
            platform: detectPlatform(txn.merchant_name || txn.name || ''),
            pending: txn.pending,
        }));

        res.json({
            transactions: formatted,
            totalCount: allTransactions.length,
            bettingCount: transactions.length,
        });
    } catch (error) {
        console.error('Error fetching transactions:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to fetch transactions',
            details: error.response?.data?.error_message || error.message,
        });
    }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ENDPOINT 4: Get Account Balances
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
app.get('/api/plaid/balances', async (req, res) => {
    try {
        const userId = req.query.userId || 'default-user';
        const userToken = userTokens.get(userId);

        if (!userToken) {
            return res.status(404).json({ error: 'No bank connected for this user.' });
        }

        const response = await plaidClient.accountsBalanceGet({
            access_token: userToken.access_token,
        });

        const accounts = response.data.accounts.map(acct => ({
            id: acct.account_id,
            name: acct.name,
            officialName: acct.official_name,
            type: acct.type,
            subtype: acct.subtype,
            balanceCurrent: acct.balances.current,
            balanceAvailable: acct.balances.available,
            currency: acct.balances.iso_currency_code,
        }));

        res.json({ accounts });
    } catch (error) {
        console.error('Error fetching balances:', error.response?.data || error.message);
        res.status(500).json({
            error: 'Failed to fetch balances',
            details: error.response?.data?.error_message || error.message,
        });
    }
});

// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
// ENDPOINT 5: Check Connection Status
// ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
app.get('/api/plaid/status', async (req, res) => {
    const userId = req.query.userId || 'default-user';
    const userToken = userTokens.get(userId);

    res.json({
        connected: !!userToken,
        item_id: userToken?.item_id || null,
    });
});

// ── Helpers ──
function detectPlatform(merchantName) {
    const name = merchantName.toLowerCase();
    for (const platform of BETTING_PLATFORMS) {
        if (name.includes(platform)) {
            // Capitalize first letter of each word
            return platform.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
        }
    }
    return 'Unknown';
}

// ── Start Server ──
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`\n🎲 Betting Clarity Server running on http://localhost:${PORT}`);
    console.log(`   Plaid Environment: ${process.env.PLAID_ENV || 'sandbox'}`);
    console.log(`   Client ID: ${process.env.PLAID_CLIENT_ID ? '✅ Set' : '❌ Missing'}`);
    console.log(`   Secret:    ${process.env.PLAID_SECRET ? '✅ Set' : '❌ Missing'}\n`);
});
