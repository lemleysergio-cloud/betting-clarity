export function renderSignup() {
  return `
    <div class="auth-container">
      <div class="auth-header-nav">
        <button class="back-btn" id="btn-back-welcome">←</button>
      </div>
      
      <div class="auth-content">
        <h1 class="auth-title" style="font-size: 32px; margin-bottom: var(--space-md);">Create Account</h1>
        <p class="auth-subtitle" style="margin-bottom: var(--space-xl);">Join The Bank to start tracking.</p>
        
        <form id="signup-form" class="auth-form">
          <div class="form-group">
            <label class="auth-label">Full Name</label>
            <input type="text" class="auth-input" id="input-name" placeholder="Mr. Monopoly" required>
          </div>
          
          <div class="form-group">
            <label class="auth-label">Email</label>
            <input type="email" class="auth-input" id="input-email" placeholder="player@monopoly.com" required>
          </div>
          
          <div class="form-group">
            <label class="auth-label">Password</label>
            <input type="password" class="auth-input" id="input-password" placeholder="••••••••" required>
          </div>
          
          <button type="submit" class="btn-primary auth-btn" style="margin-top: var(--space-lg);">
            Sign Up
          </button>
          <button type="button" class="auth-link" id="btn-demo-skip" style="margin-top: var(--space-md); text-align: center; width: 100%; background: none; border: none; font-size: 14px; opacity: 0.7;">
            Skip to Demo 🚀
          </button>
        </form>
      </div>
    </div>
  `;
}

export function initSignup() {
  document.getElementById('btn-back-welcome')?.addEventListener('click', () => {
    window.navigateTo('welcome');
  });

  const form = document.getElementById('signup-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('input-name').value;
    const email = document.getElementById('input-email').value;

    if (name && email) {
      // Simulate account creation
      const user = { name, email, joined: new Date().toISOString() };
      localStorage.setItem('user', JSON.stringify(user));

      // Redirect to home (after paywall/signup flow)
      window.navigateTo('home');
    }
  });

  // Demo Skip Logic
  document.getElementById('btn-demo-skip')?.addEventListener('click', () => {
    const user = { name: 'Demo User', email: 'demo@bank.com', joined: new Date().toISOString() };
    localStorage.setItem('user', JSON.stringify(user));
    window.navigateTo('home');
  });
}
