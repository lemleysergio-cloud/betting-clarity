// =============================================
// HOME PAGE — "THE BANK" (Real Data Integration)
// =============================================
import { Chart, registerables } from 'chart.js';
import { PlaidService } from '../services/plaid.js';
import { getStatsData } from '../data/statsProcessor.js';

Chart.register(...registerables);

// Helper for currency formatting
function formatMoney(amount) {
  const abs = Math.abs(amount);
  const dollars = Math.floor(abs);
  const cents = Math.round((abs - dollars) * 100).toString().padStart(2, '0');
  const sign = amount < 0 ? '-' : '';
  return { sign, dollars: sign + '$' + dollars.toLocaleString(), cents };
}

export function renderHome() {
  return `
    <!-- THE BANK Hero -->
    <div class="bank-hero">
      <div class="bank-hero-inner">
        <div class="bank-hero-ornament">
          <span>♔</span>
        </div>
        <div class="bank-hero-title">NET BANKROLL</div>
        <div class="bankroll-amount">
          $<span id="display-balance">0</span><span class="bankroll-cents">.00</span>
        </div>
        <div class="bankroll-subtitle">Real-Time Balance</div>
        <div class="net-today neutral" id="display-net-today-container">
           <span id="display-net-today">$0.00</span> Today
        </div>
      </div>
    </div>

    <!-- Net Gain Over Time -->
    <div class="section-header">
      <span class="section-title">Net Gain Last 30 Days</span>
      <span class="section-link" style="opacity:0.5; cursor:default;">Trend</span>
    </div>
    <div class="card delay-1">
      <div style="height: 220px; width: 100%;">
        <canvas id="net-gain-chart"></canvas>
      </div>
    </div>

    <!-- Recent Activity -->
    <div class="section-header">
      <span class="section-title">Recent Activity</span>
      <span class="section-link" id="btn-see-all-tx" style="cursor: pointer;">See All</span>
    </div>
    <div class="card delay-3" style="padding: 0;" id="tx-list">
       <div style="padding:20px; text-align:center; color:var(--text-muted);">Loading transactions...</div>
    </div>
  `;
}

export function initHome() {
  loadData();

  // "See All" Logic 
  const seeAllBtn = document.getElementById('btn-see-all-tx');
  const txList = document.getElementById('tx-list');
  let expanded = false;
  let currentTransactions = [];
  let stats = null;

  seeAllBtn?.addEventListener('click', () => {
    if (currentTransactions.length === 0) return;
    expanded = !expanded;
    renderTransactions(txList, currentTransactions, expanded);
    seeAllBtn.textContent = expanded ? 'Show Less' : 'See All';
  });

  async function loadData() {
    try {
      const isConnected = await PlaidService.isConnected();
      if (!isConnected) {
        document.getElementById('tx-list').innerHTML = `
            <div style="padding:30px; text-align:center; color:var(--text-muted);">
               <div>No bank connected</div>
               <div style="font-size:12px; margin-top:8px;">Go to Settings to connect</div>
            </div>`;
        return;
      }

      // 1. Get processed stats (transactions + metadata)
      stats = await getStatsData();
      currentTransactions = stats.transactions;

      renderTransactions(document.getElementById('tx-list'), currentTransactions, false);

      // 2. Fetch Balance directly for real-time check
      const balanceData = await PlaidService.getBalances();
      if (balanceData.accounts.length > 0) {
        const total = balanceData.accounts.reduce((sum, acc) => sum + (acc.balanceAvailable || acc.balanceCurrent || 0), 0);
        const formatted = formatMoney(total);
        document.getElementById('display-balance').innerText = formatted.dollars.replace('$', '');
        document.getElementsByClassName('bankroll-cents')[0].innerText = '.' + formatted.cents;
      }

      // 3. Calculate "Today"
      const today = new Date().toISOString().split('T')[0];
      const todayTx = currentTransactions.filter(t => t.date === today);
      // Plaid Amount > 0 is DEPOSIT (loss for bankroll), < 0 is WITHDRAWAL (gain)
      // statsProcessor handles this logic, but raw transactions are raw Plaid
      // Let's use raw Plaid logic: 
      // Net Change = Sum of (Amount * -1)
      const netToday = todayTx.reduce((sum, t) => sum + (t.amount * -1), 0);

      const todayEl = document.getElementById('display-net-today');
      const todayContainer = document.getElementById('display-net-today-container');
      const todaySign = netToday >= 0 ? '+' : '-';
      todayEl.innerText = `${todaySign}$${Math.abs(netToday).toFixed(2)}`;
      todayContainer.className = `net-today ${netToday >= 0 ? 'positive' : 'negative'}`;

      // 4. Render Chart (Standard, no scroll)
      renderTrendChart(currentTransactions);

    } catch (e) {
      console.error('Home load error:', e);
      document.getElementById('tx-list').innerHTML = `<div style="padding:20px; text-align:center; color:var(--luxury-tax);">Error loading data</div>`;
    }
  }

  function renderTrendChart(txs) {
    const ctx = document.getElementById('net-gain-chart');
    if (!ctx || txs.length === 0) return;

    // Chronological order
    const chronological = [...txs].reverse();

    const labels = [];
    const data = [];
    let cumulative = 0;

    chronological.forEach(tx => {
      // P&L = amount * -1
      cumulative += (tx.amount * -1);
      labels.push(tx.date.slice(5)); // MM-DD
      data.push(cumulative);
    });

    if (data.length < 2) {
      labels.unshift('Start');
      data.unshift(0);
    }

    new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: [{
          label: 'Net Gain',
          data: data,
          borderColor: '#C9A84C',
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx: c, chartArea } = chart;
            if (!chartArea) return 'rgba(201, 168, 76, 0.1)';
            const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, 'rgba(201, 168, 76, 0.25)');
            gradient.addColorStop(1, 'rgba(201, 168, 76, 0)');
            return gradient;
          },
          borderWidth: 2,
          pointRadius: 3,
          pointBackgroundColor: '#1A2A1F',
          pointBorderColor: '#C9A84C',
          fill: true,
          tension: 0.4,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#6B7F72', font: { family: 'Outfit', size: 10 }, maxTicksLimit: 6 },
            border: { display: false },
          },
          y: {
            grid: { color: 'rgba(45, 70, 54, 0.2)', drawBorder: false },
            ticks: { display: false },
            border: { display: false },
          },
        },
        interaction: {
          mode: 'index',
          intersect: false,
        },
      },
    });
  }
}

function renderTransactions(container, txs, expanded) {
  if (txs.length === 0) {
    container.innerHTML = `<div style="padding:30px; text-align:center; color:var(--text-muted);">No recent transactions</div>`;
    return;
  }

  const list = expanded ? txs : txs.slice(0, 4);

  container.innerHTML = list.map((tx, i) => {
    // Plaid: positive amount = money OUT (Deposit/Loss from bank perspective)
    // Plaid: negative amount = money IN (Withdrawal/Win)
    const isWin = tx.amount < 0;
    const amountDisplay = Math.abs(tx.amount).toFixed(2);
    const platformName = getPlatformName(tx.name);
    const icon = getPlatformIcon(platformName);

    return `
        <div class="transaction-entry" style="animation: slideUp 0.3s ease ${i * 0.05}s backwards;">
          <div class="transaction-indicator" style="background: ${isWin ? 'var(--pass-go)' : 'var(--luxury-tax)'}"></div>
          <div style="margin-right:12px; font-size:20px;">${icon}</div>
          <div class="transaction-info">
            <div class="transaction-desc">${platformName}</div>
            <div class="transaction-date">${tx.date}</div>
          </div>
          <div class="transaction-amount ${isWin ? 'text-green' : 'text-red'}">
            ${isWin ? '+' : '-'}$${amountDisplay}
          </div>
        </div>
      `;
  }).join('');
}

function getPlatformName(name) {
  if (!name) return 'Other';
  const lower = name.toLowerCase();
  if (lower.includes('draftkings')) return 'DraftKings';
  if (lower.includes('fanduel')) return 'FanDuel';
  if (lower.includes('mgm')) return 'BetMGM';
  if (lower.includes('caesars') || lower.includes('william hill')) return 'Caesars';
  if (lower.includes('bet365')) return 'Bet365';
  if (lower.includes('rivers') || lower.includes('sugarhouse')) return 'BetRivers';
  if (lower.includes('fanatics') || lower.includes('pointsbet')) return 'Fanatics';
  if (lower.includes('espn') || lower.includes('penn national')) return 'ESPN BET';
  if (lower.includes('prizepicks')) return 'PrizePicks';
  if (lower.includes('underdog')) return 'Underdog';
  return name; // Fallback to raw name if no match
}

function getPlatformIcon(name) {
  switch (name) {
    case 'DraftKings': return '👑';
    case 'FanDuel': return '🛡️';
    case 'BetMGM': return '🦁';
    case 'Caesars': return '🏛️';
    case 'Bet365': return '🟢';
    case 'Fanatics': return '🧢';
    case 'ESPN BET': return '📺';
    case 'PrizePicks': return '🎯';
    case 'Underdog': return '🐶';
    default: return '🎲';
  }
}
