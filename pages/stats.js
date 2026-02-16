// =============================================
// STATS PAGE — BANK TRANSACTION ANALYTICS (REAL DATA)
// =============================================
import { Chart, registerables } from 'chart.js';
import { getStatsData } from '../data/statsProcessor.js';

Chart.register(...registerables);

let statsData = null;

export function renderStats() {
  // Layout skeleton - data populated by initStats
  return `
    <div class="page-header">
      <div class="page-title">Your Stats</div>
      <div class="page-subtitle">Bank transaction analytics</div>
    </div>

    <!-- Key Metrics -->
    <div class="stat-row">
      <div class="stat-card delay-1">
        <div class="stat-value text-red" id="stat-deposited">...</div>
        <div class="stat-label">Total Deposited</div>
        <div style="margin-top: 6px; font-size: 11px; color: var(--text-muted);">
          Bank → Apps
        </div>
      </div>
      <div class="stat-card delay-2">
        <div class="stat-value text-green" id="stat-withdrawn">...</div>
        <div class="stat-label">Total Withdrawn</div>
        <div style="margin-top: 6px; font-size: 11px; color: var(--text-muted);">
          Apps → Bank
        </div>
      </div>
    </div>

    <div class="stat-row">
      <div class="stat-card delay-3">
        <div class="stat-value" id="stat-net-profit">...</div>
        <div class="stat-label">Net Profit</div>
      </div>
      <div class="stat-card delay-4">
        <div class="stat-value" id="stat-roi">...</div>
        <div class="stat-label">ROI</div>
      </div>
    </div>

    <!-- Deposits vs Withdrawals Chart -->
    <div class="section-header">
      <span class="section-title">Deposits vs Withdrawals</span>
    </div>
    <div class="card delay-5">
      <!-- Timeframe selector could go here if we had historical data buckets -->
      <div style="padding:10px; text-align:center; font-size:12px; opacity:0.6;">All Time</div>
      <div class="chart-container" style="height: 220px;">
        <canvas id="flow-chart"></canvas>
      </div>
    </div>

    <!-- Cash Flow Breakdown -->
    <div class="section-header">
      <span class="section-title">Cash Flow by Platform</span>
    </div>
    <div id="platforms-container">
        <div style="padding:20px; text-align:center; color:var(--text-muted);">Loading stats...</div>
    </div>

    <!-- Deposit/Withdrawal Ratio Doughnut -->
    <div class="section-header">
      <span class="section-title">Money Flow Ratio</span>
    </div>
    <div class="card delay-7">
      <div class="chart-container" style="height: 200px;">
        <canvas id="ratio-chart"></canvas>
      </div>
    </div>
  `;
}

export async function initStats() {
  // Load real data
  statsData = await getStatsData();

  // 1. Update Key Metrics
  document.getElementById('stat-deposited').innerText = '$' + statsData.totalDeposited.toLocaleString();
  document.getElementById('stat-withdrawn').innerText = '$' + statsData.totalWithdrawn.toLocaleString();

  const netEl = document.getElementById('stat-net-profit');
  netEl.innerText = (statsData.netProfit >= 0 ? '+' : '-') + '$' + Math.abs(statsData.netProfit).toLocaleString();
  netEl.className = 'stat-value ' + (statsData.netProfit >= 0 ? 'text-green' : 'text-red');

  const roiEl = document.getElementById('stat-roi');
  roiEl.innerText = statsData.roi + '%';
  roiEl.className = 'stat-value ' + (parseFloat(statsData.roi) >= 0 ? 'text-gold' : 'text-red');

  // 2. Bar Chart (Deposits vs Withdrawals)
  const flowCtx = document.getElementById('flow-chart');
  if (flowCtx) {
    // For now, just show "All Time" total as single bars or simple breakdown if we had time buckets
    // Let's show All Time totals side-by-side
    new Chart(flowCtx, {
      type: 'bar',
      data: {
        labels: ['Total'],
        datasets: [
          {
            label: 'Deposits',
            data: [statsData.totalDeposited],
            backgroundColor: 'rgba(199, 0, 0, 0.6)',
            borderColor: '#C70000',
            borderWidth: 1,
            borderRadius: 4,
          },
          {
            label: 'Withdrawals',
            data: [statsData.totalWithdrawn],
            backgroundColor: 'rgba(141, 198, 63, 0.6)',
            borderColor: '#8DC63F',
            borderWidth: 1,
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#9BAFA1', font: { family: 'Outfit' } }
          }
        },
        scales: {
          x: { display: false },
          y: {
            grid: { color: 'rgba(45, 70, 54, 0.4)' },
            ticks: { color: '#6B7F72', callback: (val) => '$' + (val / 1000).toFixed(0) + 'K' },
            border: { display: false },
          },
        },
      },
    });
  }

  // 3. Platform Breakdown Cards
  const container = document.getElementById('platforms-container');
  if (statsData.platforms.length === 0) {
    container.innerHTML = `<div style="padding:20px; text-align:center;">No platform usage detected yet.</div>`;
  } else {
    container.innerHTML = statsData.platforms.map((p, i) => {
      // Stats Logic
      const roi = p.deposits > 0 ? ((p.netPnl / p.deposits) * 100).toFixed(1) : '0';
      const totalVol = p.deposits + p.withdrawals;
      const depPct = totalVol > 0 ? (p.deposits / totalVol * 100).toFixed(0) : 0;
      const wdPct = totalVol > 0 ? (p.withdrawals / totalVol * 100).toFixed(0) : 0;

      // Filter transactions for this platform
      const pNameLower = p.name.toLowerCase();
      const platformTx = statsData.transactions.filter(tx => {
        const tName = (tx.name || '').toLowerCase();
        if (pNameLower === 'draftkings') return tName.includes('draftkings');
        if (pNameLower === 'fanduel') return tName.includes('fanduel');
        if (pNameLower === 'betmgm') return tName.includes('mgm');
        if (pNameLower === 'caesars') return tName.includes('caesars') || tName.includes('william hill');
        return tName.includes(pNameLower);
      }).slice(0, 3);

      return `
      <div class="platform-card-wrapper delay-${i + 6}">
        <div class="platform-card" data-stats-platform-id="${p.id}" style="cursor: pointer; margin-bottom: 0;">
          <img src="${p.logo}" alt="${p.name}" class="platform-icon" style="border-radius: 10px; object-fit: cover; width:44px; height:44px;" 
               onerror="this.style.display='none'; this.nextElementSibling.style.display='flex'" />
          <div class="platform-fallback-icon" style="display:none; background: ${p.color}; color:white; font-weight:bold; width:44px; height:44px; align-items:center; justify-content:center; border-radius:10px; font-size:18px;">
             ${p.name.charAt(0)}
          </div>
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
            <div class="platform-pnl-label">Net</div>
          </div>
          <div class="platform-chevron">›</div>
        </div>

        <div class="platform-detail" id="stats-detail-${p.id}">
          <div class="platform-detail-inner">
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

    // Add expand/collapse listeners
    document.querySelectorAll('.platform-card[data-stats-platform-id]').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.dataset.statsPlatformId;
        const detail = document.getElementById('stats-detail-' + id);
        if (!detail) return;

        const isOpen = detail.classList.contains('open');

        // Close all others first
        document.querySelectorAll('#platforms-container .platform-detail.open').forEach(d => {
          d.classList.remove('open');
          d.style.maxHeight = '0';
        });
        document.querySelectorAll('#platforms-container .platform-card.expanded').forEach(c => {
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

  // 4. Ratio Chart
  const ratioCtx = document.getElementById('ratio-chart');
  if (ratioCtx) {
    const deps = statsData.totalDeposited;
    const wds = statsData.totalWithdrawn;

    // Fallback if 0
    const data = (deps + wds === 0) ? [1, 0] : [deps, wds];
    const bg = (deps + wds === 0) ? ['#333', '#333'] : ['#C70000', '#8DC63F'];

    new Chart(ratioCtx, {
      type: 'doughnut',
      data: {
        labels: ['Deposited', 'Withdrawn'],
        datasets: [{
          data: data,
          backgroundColor: bg,
          borderColor: 'transparent',
          borderWidth: 0,
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#9BAFA1', font: { family: 'Outfit' }, usePointStyle: true }
          }
        },
      },
    });
  }
}
