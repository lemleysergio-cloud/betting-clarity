// =============================================
// BETTING CLARITY — MAIN ENTRY POINT
// =============================================
import './index.css';
import { renderWelcome, initWelcome } from './pages/welcome.js';
import { renderPaywall, initPaywall } from './pages/paywall.js';
import { renderHome, initHome } from './pages/home.js';
import { renderSettings, initSettings } from './pages/settings.js';
import { renderStats, initStats } from './pages/stats.js';
import { renderPlatforms, initPlatforms } from './pages/platforms.js';
import { renderPromos, initPromos } from './pages/promos.js';

// ── Global Navigation State ──
window.navigateTo = (pageId, params = {}) => {
    const content = document.getElementById('page-content');
    const tabBar = document.getElementById('tab-bar');

    // Hide tab bar for specific pages
    if (['welcome', 'quiz', 'paywall', 'signup'].includes(pageId)) {
        tabBar.style.display = 'none';
    } else {
        tabBar.style.display = 'flex';
        updateActiveTab(pageId);
    }

    // Render Page Content
    switch (pageId) {
        case 'welcome':
            content.innerHTML = renderWelcome();
            initWelcome();
            break;
        case 'paywall':
            content.innerHTML = renderPaywall();
            initPaywall();
            break;
        case 'home':
            content.innerHTML = renderHome();
            initHome();
            break;
        case 'settings':
            content.innerHTML = renderSettings();
            initSettings();
            break;
        case 'stats':
            content.innerHTML = renderStats();
            initStats();
            break;
        case 'platforms':
            content.innerHTML = renderPlatforms();
            initPlatforms();
            break;
        case 'promos':
            content.innerHTML = renderPromos();
            initPromos();
            break;
        case 'signup':
            // Redirect to home for now if signup not implemented
            window.navigateTo('home');
            break;
        default:
            console.warn(`Page ${pageId} not found, redirecting to home`);
            window.navigateTo('home');
    }

    // Scroll to top
    window.scrollTo(0, 0);
};

// ── Tab Bar Logic ──
function updateActiveTab(pageId) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        if (btn.dataset.page === pageId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const page = btn.dataset.page;
        window.navigateTo(page);
    });
});

// ── Init App ──
const user = localStorage.getItem('user');
if (user) {
    window.navigateTo('home');
} else {
    window.navigateTo('welcome');
}
