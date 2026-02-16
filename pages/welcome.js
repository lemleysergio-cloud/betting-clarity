// =============================================
// BANKROLL BOARD — WELCOME SCREEN
// =============================================

export function renderWelcome() {
    return `
    <div class="welcome-screen">
      <!-- Decorative background elements -->
      <div class="welcome-bg-accent"></div>
      <div class="welcome-bg-glow"></div>

      <div class="welcome-content">

        <!-- Top Hat Logo -->
        <div class="welcome-logo">
          <svg viewBox="0 0 80 80" width="80" height="80" fill="none">
            <!-- Hat brim -->
            <ellipse cx="40" cy="62" rx="34" ry="8" fill="var(--bank-accent)" opacity="0.9"/>
            <ellipse cx="40" cy="60" rx="34" ry="8" fill="var(--bank-accent)"/>
            <!-- Hat body -->
            <rect x="20" y="22" width="40" height="40" rx="4" fill="var(--bank-accent)"/>
            <!-- Hat top -->
            <rect x="22" y="18" width="36" height="8" rx="3" fill="var(--bank-accent-light)"/>
            <!-- Hat band -->
            <rect x="20" y="48" width="40" height="6" rx="1" fill="var(--bank-darker)" opacity="0.35"/>
            <!-- Shine highlight -->
            <rect x="28" y="26" width="4" height="18" rx="2" fill="rgba(255,255,255,0.15)"/>
          </svg>
        </div>

        <!-- Title -->
        <h1 class="welcome-title">Bankroll<br>Board</h1>

        <!-- Gold Divider -->
        <div class="welcome-divider">
          <span class="welcome-divider-diamond">◆</span>
        </div>

        <!-- Tagline -->
        <p class="welcome-tagline">
          Your bets hit different when you<br>
          track what actually hits your bank.
        </p>

        <!-- Feature Pills -->
        <div class="welcome-features">
          <div class="welcome-pill">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="var(--bank-accent)">
              <path d="M10 2a8 8 0 100 16 8 8 0 000-16zm1 11H9v-2h2v2zm0-4H9V5h2v4z"/>
            </svg>
            <span>Bank-Connected</span>
          </div>
          <div class="welcome-pill">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="var(--bank-accent)">
              <path d="M3 3v14h14V3H3zm12 12H5V7h10v8z"/>
              <rect x="7" y="9" width="2" height="4" rx="0.5"/>
              <rect x="11" y="11" width="2" height="2" rx="0.5"/>
              <rect x="9" y="10" width="2" height="3" rx="0.5"/>
            </svg>
            <span>Real P&amp;L</span>
          </div>
          <div class="welcome-pill">
            <svg viewBox="0 0 20 20" width="16" height="16" fill="var(--bank-accent)">
              <path d="M10 2l2.09 4.26L17 7.27l-3.18 3.73.64 5L10 13.27 5.54 16l.64-5L3 7.27l4.91-1.01z"/>
            </svg>
            <span>Promo Tracker</span>
          </div>
        </div>

        <!-- CTA -->
        <button class="welcome-btn" id="btn-get-started">
          Get Started
          <svg viewBox="0 0 20 20" width="18" height="18" fill="currentColor" style="margin-left:6px;">
            <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"/>
          </svg>
        </button>

        <!-- Footer -->
        <div class="welcome-footer">
          Already have an account? <span class="welcome-login-link" id="btn-login-link">Log In</span>
        </div>

      </div>

      <!-- Crown watermark -->
      <div class="welcome-watermark">♛</div>
    </div>
  `;
}

export function initWelcome() {
    document.getElementById('btn-get-started')?.addEventListener('click', () => {
        window.navigateTo('quiz');
    });

    document.getElementById('btn-login-link')?.addEventListener('click', () => {
        window.navigateTo('signup');
    });
}
