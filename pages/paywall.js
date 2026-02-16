import { RevenueCatService } from '../services/revenuecat.js';

export function renderPaywall() {
  if (RevenueCatService.isNative) {
    return `<div id="native-paywall-placeholder" style="background: var(--bank-darker); min-height: 100vh;"></div>`;
  }

  return `
    <div class="auth-container">
      <div class="modal-fs-header" style="background: transparent; border: none; padding-top: 0;">
        <button class="modal-fs-close" id="btn-close-paywall">✕</button>
      </div>
      
      <div class="paywall-content">
        <div class="paywall-hero">
          <div class="paywall-icon">💎</div>
          <h1 class="auth-title">Bankroll Board</h1>
          <p class="auth-subtitle">Unlock unlimited stats, advanced filters,<br>and platform tracking.</p>
        </div>
        
        <div class="paywall-options" id="paywall-options-container">
          <!-- Loading... -->
          <div style="text-align: center; color: var(--text-muted);">Loading options...</div>
        </div>

        <div class="auth-footer">
          <span class="auth-link" id="btn-restore">Restore Purchases</span>
        </div>
      </div>
    </div>
  `;
}

export function initPaywall() {
  const container = document.getElementById('paywall-options-container');

  // Launch Native Paywall (iOS/Android)
  if (RevenueCatService.isNative) {
    RevenueCatService.presentPaywall().then(hasEntitlement => {
      // If purchase successful or already entitled
      if (hasEntitlement) {
        const user = localStorage.getItem('user');
        if (!user) {
          window.navigateTo('signup');
        } else {
          window.navigateTo('stats'); // or previous page
        }
      } else {
          // If cancelled or failed, go back to home or previous screen
          window.navigateTo('home');
      }
    });
    // Stop here to avoid rendering HTML paywall underneath
    return;
  }

  const closeBtn = document.getElementById('btn-close-paywall');

  closeBtn?.addEventListener('click', () => {
    // Go back or home
    window.navigateTo('home');
  });

  document.getElementById('btn-restore')?.addEventListener('click', async () => {
    try {
      await RevenueCatService.restorePurchases();
      alert('Purchases restored!');
      window.navigateTo('home');
    } catch (e) {
      alert('Failed to restore.');
    }
  });

  // Fetch Offerings (HTML Logic)
  RevenueCatService.getOfferings().then(offerings => {
    if (!offerings || !offerings.availablePackages.length) {
      container.innerHTML = '<div style="color:red">No products found</div>';
      return;
    }

    container.innerHTML = ''; // clear loading

    // Sort logic handled by RevenueCat usually, or manual
    offerings.availablePackages.forEach(pkg => {
      const product = pkg.product;
      const el = document.createElement('div');
      el.className = 'paywall-option';
      el.innerHTML = `
        <div class="paywall-option-info">
          <div class="paywall-option-title">${product.title}</div>
          <div class="paywall-option-desc">${product.description}</div>
        </div>
        <div class="paywall-option-price">${product.priceString}</div>
      `;

      el.addEventListener('click', async () => {
        el.style.opacity = '0.7';
        el.innerText = 'Purchasing...';

        try {
          const info = await RevenueCatService.purchasePackage(pkg);
          if (info && (info.entitlements.active['pro'] || info.entitlements.active['p_pro'])) {
            // Success
            alert('Welcome to Pro!');
            setTimeout(() => {
              // If user is not logged in (onboarding), go to Signup
              const user = localStorage.getItem('user');
              if (!user) {
                window.navigateTo('signup');
              } else {
                window.navigateTo('stats'); // or previous page
              }
            }, 1000);
          } else {
            el.innerText = 'Failed';
            setTimeout(() => window.navigateTo('paywall'), 1000);
          }
        } catch (e) {
          console.error(e);
          el.innerText = 'Error';
          // Stay on paywall
        }
      });

      container.append(el);
    });

    // Add "Maybe Later" button for onboarding flow
    const skipBtn = document.createElement('button');
    skipBtn.className = 'auth-link';
    skipBtn.style.marginTop = 'var(--space-lg)';
    skipBtn.innerText = 'Maybe Later';
    skipBtn.addEventListener('click', () => {
      // If user is not logged in, go to Signup
      const user = localStorage.getItem('user');
      if (!user) {
        window.navigateTo('signup');
      } else {
        window.navigateTo('home');
      }
    });
    container.append(skipBtn);
  });
}
