// =============================================
// SETTINGS PAGE
// =============================================

import { RevenueCatService } from '../services/revenuecat.js';
import { PlaidService } from '../services/plaid.js';

export function renderSettings() {
  return `
    <div class="page-header">
      <div class="page-title">Settings</div>
      <div class="page-subtitle">Manage your account & preferences</div>
    </div>

    <!-- Account Section -->
    <div class="settings-section">
      <div class="settings-section-title">Account</div>
      <div class="settings-item" style="border-radius: var(--radius-md) var(--radius-md) 0 0;">
        <div class="settings-item-left">
          <div class="settings-icon">🔒</div>
          <span class="settings-label">Profile & Privacy</span>
        </div>
        <span class="settings-chevron">›</span>
      </div>
      <div class="settings-item">
        <div class="settings-item-left">
          <div class="settings-icon">💎</div>
          <span class="settings-label">Subscription</span>
        </div>
        <span class="card-badge badge-gold" id="btn-manage-sub" style="cursor:poiner;">Manage</span>
      </div>
      <div class="settings-item" style="border-radius: 0 0 var(--radius-md) var(--radius-md);">
        <div class="settings-item-left">
          <div class="settings-icon">💳</div>
          <span class="settings-label">Payment Methods</span>
        </div>
        <span class="settings-chevron">›</span>
      </div>
    </div>

    <!-- Connected Banks -->
    <div class="settings-section">
      <div class="settings-section-title">Connected Banks</div>
      <div id="bank-connection-container">
        <!-- Dynamic Content -->
        <div class="settings-item" style="border-radius: var(--radius-md); opacity: 0.5;">
           <span style="font-size:13px; color:var(--text-muted);">Checking connection...</span>
        </div>
      </div>
    </div>

    <!-- General Section -->
    <div class="settings-section">
      <div class="settings-section-title">General</div>
      <div class="settings-item" style="border-radius: var(--radius-md) var(--radius-md) 0 0;">
        <div class="settings-item-left">
          <div class="settings-icon">🌙</div>
          <span class="settings-label">Dark Mode</span>
        </div>
        <label class="toggle">
          <input type="checkbox" id="toggle-dark" checked />
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="settings-item">
        <div class="settings-item-left">
          <div class="settings-icon">🔔</div>
          <span class="settings-label">Notifications</span>
        </div>
        <label class="toggle">
          <input type="checkbox" id="toggle-notifications" checked />
          <span class="toggle-slider"></span>
        </label>
      </div>
      <div class="settings-item">
        <div class="settings-item-left">
          <div class="settings-icon">🎨</div>
          <span class="settings-label">Display & Graphics</span>
        </div>
        <span class="settings-chevron">›</span>
      </div>
      <div class="settings-item" style="border-radius: 0 0 var(--radius-md) var(--radius-md);">
        <div class="settings-item-left">
          <div class="settings-icon">🔊</div>
          <span class="settings-label">Sound & Haptics</span>
        </div>
        <span class="settings-chevron">›</span>
      </div>
    </div>

    <!-- Data Section -->
    <div class="settings-section">
      <div class="settings-section-title">Data</div>
      <div class="settings-item" style="border-radius: var(--radius-md) var(--radius-md) 0 0;">
        <div class="settings-item-left">
          <div class="settings-icon">📊</div>
          <span class="settings-label">Export Bet History</span>
        </div>
        <span class="settings-chevron">›</span>
      </div>
      <div class="settings-item" style="border-radius: 0 0 var(--radius-md) var(--radius-md);">
        <div class="settings-item-left">
          <div class="settings-icon">🔄</div>
          <span class="settings-label">Sync Bank Transactions</span>
        </div>
        <span class="card-badge badge-gold">Last: 2h ago</span>
      </div>
    </div>

    <!-- About -->
    <div class="settings-section">
      <div class="settings-section-title">About</div>
      <div class="settings-item" style="border-radius: var(--radius-md);">
        <div class="settings-item-left">
          <div class="settings-icon">ℹ️</div>
          <span class="settings-label">Version 1.0.0</span>
        </div>
        <span style="font-size: 11px; color: var(--text-muted);">Betting Clarity</span>
      </div>
    </div>

    <!-- Log Out -->
    <button class="logout-btn" id="btn-logout">Log Out</button>

    <div style="text-align: center; padding: var(--space-md); padding-bottom: var(--space-2xl);">
      <div style="font-size: 11px; color: var(--text-muted);">
        Built with discipline. 🎩
      </div>
    </div>
  `;
}

export function initSettings() {
  // Toggle event listeners
  const darkToggle = document.getElementById('toggle-dark');
  if (darkToggle) {
    darkToggle.addEventListener('change', (e) => {
      // Future: toggle dark/light mode
    });
  }

  // Manage Subscription
  document.getElementById('btn-manage-sub')?.addEventListener('click', () => {
    RevenueCatService.presentCustomerCenter();
  });

  // Check Plaid Status
  checkPlaidStatus();

  // Log Out
  document.getElementById('btn-logout')?.addEventListener('click', () => {
    // Direct logout for testing reliability
    localStorage.removeItem('user');
    localStorage.removeItem('mock_entitlement_pro');
    window.location.reload(); // Force reload to ensure clean state
  });
}

async function checkPlaidStatus() {
  const container = document.getElementById('bank-connection-container');
  if (!container) return;

  const connected = await PlaidService.isConnected();

  if (connected) {
    container.innerHTML = `
      <div class="settings-item" style="border-radius: var(--radius-md);">
        <div class="settings-item-left">
          <div class="settings-icon" style="background: rgba(0, 149, 218, 0.15);">🏦</div>
          <div>
            <span class="settings-label">Sandbox Bank ••0000</span>
            <div style="font-size: 11px; color: var(--pass-go); margin-top: 2px;">Connected via Plaid</div>
          </div>
        </div>
        <span class="card-badge badge-green">Active</span>
      </div>
    `;
  } else {
    container.innerHTML = `
      <div class="settings-item" id="btn-add-bank" style="border-radius: var(--radius-md); cursor: pointer;">
        <div class="settings-item-left">
          <div class="settings-icon" style="background: rgba(255, 255, 255, 0.05); color: var(--text-muted);">＋</div>
          <span class="settings-label">Connect Bank (Sandbox)</span>
        </div>
        <span class="settings-chevron">›</span>
      </div>
    `;

    document.getElementById('btn-add-bank').addEventListener('click', async () => {
      const btn = document.getElementById('btn-add-bank');
      btn.style.opacity = '0.5';
      btn.style.pointerEvents = 'none'; // prevent double click

      try {
        const result = await PlaidService.openLink();
        if (result) {
          // Success! Reload to refresh state
          window.location.reload();
        } else {
          btn.style.opacity = '1';
          btn.style.pointerEvents = 'all';
        }
      } catch (e) {
        console.error('Link failed', e);
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'all';
        alert('Failed to open Plaid Link. Check console.');
      }
    });
  }
}
