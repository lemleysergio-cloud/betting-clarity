// =============================================
// PROMOS PAGE — "COMMUNITY CHEST"
// =============================================
import { promos } from '../data/mockData.js';

export function renderPromos() {
    const activePromos = promos.filter(p => p.active);
    const expiredPromos = promos.filter(p => !p.active);

    return `
    <div class="page-header">
      <div class="page-title">Community Chest</div>
      <div class="page-subtitle">Active promotions & bonus opportunities</div>
    </div>

    <!-- Summary Card -->
    <div class="card delay-1" style="text-align: center; border-color: var(--community-chest-dark);">
      <div style="font-size: 36px; margin-bottom: 8px;">🎁</div>
      <div style="font-size: 24px; font-weight: 800; color: var(--community-chest);">
        ${activePromos.length} Active Promos
      </div>
      <div style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
        Estimated total EV: <span class="text-green" style="font-weight: 600;">
          +$${activePromos.reduce((sum, p) => sum + parseInt(p.ev.replace(/[^0-9]/g, '')), 0)}
        </span>
      </div>
    </div>

    <!-- Active Promos -->
    <div class="section-header">
      <span class="section-title">Active Offers</span>
      <span class="card-badge badge-green">${activePromos.length} Live</span>
    </div>
    ${activePromos.map((promo, i) => `
      <div class="promo-card delay-${i + 2}">
        <div class="promo-platform">${promo.platform}</div>
        <div class="promo-title">${promo.title}</div>
        <div class="promo-description">${promo.description}</div>
        <div class="promo-footer">
          <span class="promo-ev">${promo.ev}</span>
          <span class="promo-expiry">${promo.expiry}</span>
        </div>
      </div>
    `).join('')}

    ${expiredPromos.length > 0 ? `
      <!-- Expired Promos -->
      <div class="section-header">
        <span class="section-title">Expired</span>
      </div>
      ${expiredPromos.map((promo, i) => `
        <div class="promo-card delay-${i + 6}" style="opacity: 0.5; border-color: var(--bank-border);">
          <div class="promo-platform" style="color: var(--text-muted);">${promo.platform}</div>
          <div class="promo-title" style="color: var(--text-secondary);">${promo.title}</div>
          <div class="promo-description">${promo.description}</div>
          <div class="promo-footer">
            <span class="promo-ev" style="color: var(--text-muted);">${promo.ev}</span>
            <span class="promo-expiry" style="color: var(--luxury-tax);">Expired</span>
          </div>
        </div>
      `).join('')}
    ` : ''}

    <!-- Tip -->
    <div class="card delay-7" style="border-color: var(--gold-dim); margin-top: var(--space-md);">
      <div style="display: flex; align-items: flex-start; gap: 12px;">
        <span style="font-size: 20px;">💡</span>
        <div>
          <div style="font-size: 13px; font-weight: 600; color: var(--gold); margin-bottom: 4px;">
            Pro Tip
          </div>
          <div style="font-size: 12px; color: var(--text-secondary); line-height: 1.5;">
            Stack promos across platforms to maximize EV. The best time to check for new offers is Monday & Thursday mornings.
          </div>
        </div>
      </div>
    </div>
  `;
}

export function initPromos() {
    // No charts to init on this page
}
