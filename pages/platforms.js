// =============================================
// PLATFORMS PAGE — BETTING PLATFORM TRACKER (REAL DATA)
// =============================================
import { Chart, registerables } from 'chart.js';
import { getStatsData } from '../data/statsProcessor.js';

Chart.register(...registerables);

let statsData = null;

export function renderPlatforms() {
  return `
    <div class="page-header">
      <div class="page-title">Platforms</div>
      <div class="page-subtitle">Your connected sportsbooks</div>
    </div>

    <!-- Total P&L -->
    <div class="card delay-1" style="text-align: center;">
      <div class="card-label" style="margin-bottom: 8px;">Total Net P&L</div>
      <div id="platform-total-pnl" style="font-family: 'Playfair Display', serif; font-size: 32px; font-weight: 800; color: var(--pass-go);">
        ...
      </div>
      <div id="platform-count" style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">
        Across ... platforms
      </div>
    </div>

    <!-- Distribution Chart -->
    <div class="section-header">
      <span class="section-title">Bankroll Distribution</span>
    </div>
    <div class="card delay-2">
      <div class="chart-container" style="height: 220px;">
        <canvas id="distribution-chart"></canvas>
      </div>
    </div>

    <!-- Platform Cards -->
    <div class="section-header">
      <span class="section-title">Active Platforms</span>
    </div>
    <div id="platforms-list">
        <div style="padding:20px; text-align:center; color:var(--text-muted);">Loading platforms...</div>
    </div>
  `;
}

export async function initPlatforms() {
  statsData = await getStatsData();
  const platforms = statsData.platforms;

  // 1. Update Total P&L Header
  const totalPnl = statsData.netProfit;
  const pnlEl = document.getElementById('platform-total-pnl');
  if (pnlEl) {
    pnlEl.innerText = (totalPnl >= 0 ? '+' : '-') + '$' + Math.abs(totalPnl).toLocaleString();
    pnlEl.style.color = totalPnl >= 0 ? 'var(--pass-go)' : 'var(--luxury-tax)';
  }
  const countEl = document.getElementById('platform-count');
  if (countEl) countEl.innerText = `Across ${platforms.length} platforms`;

  // 2. Render Platform List
  const container = document.getElementById('platforms-list');
  if (platforms.length === 0) {
    container.innerHTML = `<div style="padding:20px; text-align:center; color:var(--text-muted);">No activity recorded yet.</div>`;
  } else {
    container.innerHTML = platforms.map((p, i) => {
      // Logic for ROI and Bar widths
      const roi = p.deposits > 0 ? ((p.netPnl / p.deposits) * 100).toFixed(1) : '0';
      const totalVol = p.deposits + p.withdrawals;
      const depPct = totalVol > 0 ? (p.deposits / totalVol * 100).toFixed(0) : 0;
      const wdPct = totalVol > 0 ? (p.withdrawals / totalVol * 100).toFixed(0) : 0;

      // Filter transactions for this platform
      const pNameLower = p.name.toLowerCase();
      const platformTx = statsData.transactions.filter(tx => {
        // statsProcessor getPlatformName normalizes names, so we can simpler check
        const tName = (tx.name || '').toLowerCase();
        return tName.includes(pNameLower) || pNameLower.includes(tName);
      }).slice(0, 3); // Top 3

      // Use icon from statsProcessor if logo invalid or missing
      const iconHtml = p.logo
        ? `<img src="${p.logo}" alt="${p.name}" class="platform-icon" style="border-radius: 10px; object-fit: cover; width:44px; height:44px;" />`
        : `<div class="platform-fallback-icon" style="background: rgba(255,255,255,0.05); color:white; display:flex; align-items:center; justify-content:center; border-radius:10px; font-size:22px; width:44px; height:44px;">${p.icon || '🎲'}</div>`;

      return `
      <div class="platform-card-wrapper delay-${i + 3}">
        <div class="platform-card" data-platform-id="${p.id}" style="cursor: pointer; margin-bottom: 0;">
          ${iconHtml}

          <div class="platform-info">
            <div class="platform-name">${p.name}</div>
            <div class="platform-balance-label">
              Deposited: $${p.deposits.toLocaleString()} • Withdrawn: $${p.withdrawals.toLocaleString()}
            </div>
          </div>
          <div class="platform-pnl">
            <div class="platform-pnl-amount ${p.netPnl >= 0 ? 'text-green' : 'text-red'}">
              ${p.netPnl >= 0 ? '+' : '-'}$${Math.abs(p.netPnl).toLocaleString()}
            </div>
            <div class="platform-pnl-label">Net P&L</div>
          </div>
          <div class="platform-chevron">›</div>
        </div>

        <!-- Expandable Detail Panel -->
        <div class="platform-detail" id="detail-${p.id}">
          <div class="platform-detail-inner">
            <!-- Quick Stats Row -->
            <div class="platform-detail-stats">
              <div class="platform-detail-stat">
                <div class="platform-detail-stat-value text-red">$${p.deposits.toLocaleString()}</div>
                <div class="platform-detail-stat-label">Deposited</div>
              </div>
              <div class="platform-detail-stat">
                <div class="platform-detail-stat-value text-green">$${p.withdrawals.toLocaleString()}</div>
                <div class="platform-detail-stat-label">Withdrawn</div>
              </div>
              <div class="platform-detail-stat">
                <div class="platform-detail-stat-value text-gold">${roi}%</div>
                <div class="platform-detail-stat-label">ROI</div>
              </div>
            </div>

            <!-- Net Bar Visual -->
            <div class="platform-detail-bar">
              <div class="platform-detail-bar-label">
                <span>Cash Flow</span>
                <span class="text-green" style="font-weight: 700;">${p.netPnl >= 0 ? '+' : '-'}$${Math.abs(p.netPnl).toLocaleString()}</span>
              </div>
              <div class="platform-detail-bar-track">
                <div class="platform-detail-bar-deposit" style="width: ${depPct}%;"></div>
                <div class="platform-detail-bar-withdraw" style="width: ${wdPct}%;"></div>
              </div>
              <div class="platform-detail-bar-legend">
                <span><span class="platform-dot-red"></span> Deposited: $${p.deposits.toLocaleString()}</span>
                <span><span class="platform-dot-green"></span> Withdrawn: $${p.withdrawals.toLocaleString()}</span>
              </div>
            </div>

            ${platformTx.length > 0 ? `
            <!-- Recent Transactions for Platform -->
            <div class="platform-detail-section-title">Bank Transfers</div>
            ${platformTx.map(tx => `
              <div class="platform-detail-bet">
                <div class="platform-detail-bet-info">
                  <div class="platform-detail-bet-desc">${tx.name}</div>
                  <div class="platform-detail-bet-meta">${tx.date}</div>
                </div>
                <div class="platform-detail-bet-amount ${tx.amount < 0 ? 'text-green' : 'text-red'}">
                   ${tx.amount < 0 ? '+' : '-'}$${Math.abs(tx.amount).toLocaleString()}
                </div>
              </div>
            `).join('')}
            ` : ''}
          </div>
        </div>
      </div>
    `;
    }).join('');

    // Re-attach event listeners for expand/collapse
    document.querySelectorAll('.platform-card[data-platform-id]').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.platformId;
        const detail = document.getElementById('detail-' + id);
        if (!detail) return;

        const isOpen = detail.classList.contains('open');

        // Close all others first
        document.querySelectorAll('.platform-detail.open').forEach(d => {
          d.classList.remove('open');
          d.style.maxHeight = '0';
        });
        document.querySelectorAll('.platform-card.expanded').forEach(c => {
          c.classList.remove('expanded');
        });

        // Toggle clicked one
        if (!isOpen) {
          detail.classList.add('open');
          detail.style.maxHeight = detail.scrollHeight + 'px';
          card.classList.add('expanded');
        }
      });
    });
  }

  // 3. Distribution Chart
  const ctx = document.getElementById('distribution-chart');
  if (ctx && platforms.length > 0) {
    new Chart(ctx, {
      type: 'bar',
      data: {
        labels: platforms.map(p => p.name),
        datasets: [{
          label: 'Net P&L',
          data: platforms.map(p => p.netPnl),
          backgroundColor: platforms.map(p => p.color + 'CC'),
          borderColor: platforms.map(p => p.color),
          borderWidth: 1,
          borderRadius: 4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y', // Horizontal bars
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { color: 'rgba(45, 70, 54, 0.4)' },
            ticks: { color: '#6B7F72', callback: (val) => '$' + (val / 1000).toFixed(0) + 'K' },
            border: { display: false },
          },
          y: {
            ticks: { color: '#9BAFA1', font: { family: 'Outfit' } },
            grid: { display: false }
          }
        },
      },
    });
  }
}
