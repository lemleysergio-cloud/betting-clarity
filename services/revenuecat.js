import { Capacitor } from '@capacitor/core';
import { Purchases } from '@revenuecat/purchases-capacitor';
import { RevenueCatUI } from '@revenuecat/purchases-capacitor-ui';

// API Key provided by user
const REVENUECAT_API_KEY = 'test_zimLqyVZLswEdqBPJflPpuxwXsT';

export const RevenueCatService = {
    initialized: false,

    get isNative() {
        return Capacitor.isNativePlatform();
    },

    async configure() {
        if (this.initialized) return;

        if (this.isNative) {
            try {
                await Purchases.configure({ apiKey: REVENUECAT_API_KEY });
                this.initialized = true;
                console.log('RevenueCat configured natively');
            } catch (e) {
                console.error('RevenueCat config error:', e);
            }
        } else {
            console.log('RevenueCat configured in WEB MOCK mode');
            this.initialized = true;
        }
    },

    async getOfferings() {
        if (!this.initialized) await this.configure();

        if (this.isNative) {
            try {
                const offerings = await Purchases.getOfferings();
                return offerings.current;
            } catch (e) {
                console.error('Error fetching offerings:', e);
                return null;
            }
        } else {
            // Mock Offerings for Web Dev
            return {
                availablePackages: [
                    {
                        identifier: 'monthly',
                        packageType: 'MONTHLY',
                        product: {
                            identifier: 'pro_monthly',
                            title: 'Pro Monthly',
                            description: 'Unlock all stats',
                            priceString: '$9.99'
                        }
                    },
                    {
                        identifier: 'yearly',
                        packageType: 'ANNUAL',
                        product: {
                            identifier: 'pro_yearly',
                            title: 'Pro Yearly',
                            description: 'Save 20%',
                            priceString: '$99.99'
                        }
                    }
                ]
            };
        }
    },

    async purchasePackage(pkg) {
        if (this.isNative) {
            try {
                const { customerInfo } = await Purchases.purchasePackage({ package: pkg });
                return customerInfo;
            } catch (e) {
                if (e.userCancelled) return null;
                throw e;
            }
        } else {
            // Mock Purchase
            console.log('Mock purchase successful for:', pkg.identifier);
            const mockInfo = {
                entitlements: {
                    active: {
                        'pro': { isActive: true } // Mock entitlement "pro"
                    }
                }
            };
            // Persist mock state
            localStorage.setItem('mock_entitlement_pro', 'true');
            return mockInfo;
        }
    },

    async checkEntitlement(entitlementId = 'Market Glide Solutions Pro') {
        if (!this.initialized) await this.configure();

        if (this.isNative) {
            try {
                const customerInfo = await Purchases.getCustomerInfo();
                console.log('Checking entitlement:', entitlementId, 'in', customerInfo.entitlements.active);
                return customerInfo.entitlements.active['Market Glide Solutions Pro'] !== undefined ||
                    customerInfo.entitlements.active['pro'] !== undefined;
            } catch (e) {
                console.error('Error checking entitlement:', e);
                return false;
            }
        } else {
            // Mock Check
            return localStorage.getItem('mock_entitlement_pro') === 'true';
        }
    },

    async restorePurchases() {
        if (this.isNative) {
            try {
                const customerInfo = await Purchases.restorePurchases();
                return customerInfo;
            } catch (e) {
                console.error('Restore failed:', e);
                throw e;
            }
        } else {
            console.log('Mock restore successful');
            return { entitlements: { active: {} } };
        }
    },

    // --- UI Methods ---

    async presentPaywall() {
        if (this.isNative) {
            try {
                await RevenueCatUI.presentPaywall();
                // Check if user is now entitled
                return await this.checkEntitlement();
            } catch (e) {
                console.error('Paywall error:', e);
                return false;
            }
        } else {
            console.warn('Native Paywall not supported on Web. Use pages/paywall.js.');
            return false;
        }
    },

    async presentCustomerCenter() {
        if (this.isNative) {
            try {
                await RevenueCatUI.presentCustomerCenter();
            } catch (e) {
                console.error('Customer Center error:', e);
            }
        } else {
            console.log('Customer Center (Mock): Manage subscription dialog would appear here.');
            alert('Manage Subscription (Mock)');
        }
    }
};
