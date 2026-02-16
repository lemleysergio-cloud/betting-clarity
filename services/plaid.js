// =============================================
// BETTING CLARITY — PLAID SERVICE (Client)
// =============================================
// Handles Plaid Link integration for connecting bank accounts.
// Uses Plaid Link JS SDK via <script> tag for web,
// and the same approach for Capacitor WebView on iOS.

const SERVER_URL = 'http://localhost:3001';

export const PlaidService = {
    linkReady: false,
    linkHandler: null,

    // ── Load Plaid Link SDK ──
    async loadLinkSDK() {
        if (this.linkReady) return;

        return new Promise((resolve, reject) => {
            // Check if already loaded
            if (window.Plaid) {
                this.linkReady = true;
                resolve();
                return;
            }

            const script = document.createElement('script');
            script.src = 'https://cdn.plaid.com/link/v2/stable/link-initialize.js';
            script.onload = () => {
                this.linkReady = true;
                console.log('✅ Plaid Link SDK loaded');
                resolve();
            };
            script.onerror = () => reject(new Error('Failed to load Plaid Link SDK'));
            document.head.appendChild(script);
        });
    },

    // ── Create a Link Token from our server ──
    async createLinkToken(userId = 'default-user') {
        try {
            const response = await fetch(`${SERVER_URL}/api/plaid/create-link-token`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId }),
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.details || 'Failed to create link token');
            }

            const data = await response.json();
            return data.link_token;
        } catch (error) {
            console.error('PlaidService.createLinkToken error:', error);
            throw error;
        }
    },

    // ── Open Plaid Link UI ──
    // Returns a Promise that resolves with { publicToken, metadata } on success,
    // or null if the user exits/cancels.
    async openLink(userId = 'default-user') {
        await this.loadLinkSDK();

        const linkToken = await this.createLinkToken(userId);

        return new Promise((resolve) => {
            const handler = window.Plaid.create({
                token: linkToken,
                onSuccess: async (publicToken, metadata) => {
                    console.log('✅ Plaid Link success:', metadata.institution?.name);

                    // Exchange the public token on our server
                    try {
                        await fetch(`${SERVER_URL}/api/plaid/exchange-token`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                public_token: publicToken,
                                userId,
                            }),
                        });
                        resolve({
                            publicToken,
                            institution: metadata.institution,
                            accounts: metadata.accounts,
                        });
                    } catch (error) {
                        console.error('Token exchange failed:', error);
                        resolve(null);
                    }
                },
                onExit: (err, metadata) => {
                    if (err) {
                        console.error('Plaid Link exited with error:', err);
                    }
                    resolve(null);
                },
                onEvent: (eventName, metadata) => {
                    console.log(`Plaid event: ${eventName}`);
                },
            });

            handler.open();
        });
    },

    // ── Fetch Transactions ──
    async getTransactions(userId = 'default-user', filterBetting = true) {
        try {
            const params = new URLSearchParams({ userId, filterBetting: String(filterBetting) });
            const response = await fetch(`${SERVER_URL}/api/plaid/transactions?${params}`);

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.details || err.error || 'Failed to fetch transactions');
            }

            return await response.json();
        } catch (error) {
            console.error('PlaidService.getTransactions error:', error);
            throw error;
        }
    },

    // ── Fetch Account Balances ──
    async getBalances(userId = 'default-user') {
        try {
            const response = await fetch(`${SERVER_URL}/api/plaid/balances?userId=${userId}`);

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err.details || err.error || 'Failed to fetch balances');
            }

            return await response.json();
        } catch (error) {
            console.error('PlaidService.getBalances error:', error);
            throw error;
        }
    },

    // ── Check Connection Status ──
    async isConnected(userId = 'default-user') {
        try {
            const response = await fetch(`${SERVER_URL}/api/plaid/status?userId=${userId}`);
            const data = await response.json();
            return data.connected;
        } catch (error) {
            console.error('PlaidService.isConnected error:', error);
            return false;
        }
    },
};
