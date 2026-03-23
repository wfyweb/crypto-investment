// UI渲染基础方法 - 第一部分
// 包含：刷新所有表格、资产配置表、抄底资金速查表

/**
 * 刷新所有表格
 */
function refreshAllTables() {
    renderAssetTable();
    renderFundTable();
    renderPriceTable();
    renderInvestmentLog();
    renderPeriodTable();
    updateTotalBudgetDisplay();
}

/**
 * 渲染资产配置表
 */
function renderAssetTable() {
    const tbody = document.getElementById('assetTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    // 安全检查：确保 CONFIG 和 TOTAL_BUDGET 存在
    if (!CONFIG || CONFIG.TOTAL_BUDGET === undefined || CONFIG.TOTAL_BUDGET === null) {
        console.warn('CONFIG.TOTAL_BUDGET 未定义，跳过渲染资产配置表');
        return;
    }

    CONFIG.COINS.forEach(coin => {
        // 根据总预算和仓位占比重新计算各币种金额
        const totalAmount = CONFIG.TOTAL_BUDGET * (coin.ratio / 100);
        const dingtouAmount = totalAmount * 0.55; // 定投金额占该币种总额的55%
        const reserve = totalAmount * 0.45;       // 抄底备用金占45%

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="coin-cell">${coin.name}</td>
            <td><span class="ratio-badge">${formatRatio(coin.ratio)}</span></td>
            <td>${formatCurrency(totalAmount)}</td>
            <td style="font-size:0.75rem;">${coin.position}</td>
            <td>${formatCurrency(dingtouAmount)}</td>
            <td>${formatCurrency(reserve)}</td>
        `;
        tbody.appendChild(tr);
    });

    // 更新总计行
    const totalAssetDisplay = document.getElementById('totalAssetDisplay');
    if (totalAssetDisplay) {
        totalAssetDisplay.innerHTML = `
            <div class="fund-item"><div class="fund-label">📊 总投资预算</div><div class="fund-value">${formatCurrency(CONFIG.TOTAL_BUDGET)}</div></div>
            <div class="fund-item"><div class="fund-label">🔄 定投资金池 (55%)</div><div class="fund-value">${formatCurrency(CONFIG.TOTAL_BUDGET * 0.55)}</div></div>
            <div class="fund-item"><div class="fund-label">🎯 抄底资金池 (45%)</div><div class="fund-value">${formatCurrency(CONFIG.TOTAL_BUDGET * 0.45)}</div></div>
        `;
    }
}

/**
 * 渲染抄底资金速查表
 */
function renderFundTable() {
    const tbody = document.getElementById('fundTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    // 安全检查：确保 CONFIG 和 TOTAL_BUDGET 存在
    if (!CONFIG || CONFIG.TOTAL_BUDGET === undefined || CONFIG.TOTAL_BUDGET === null) {
        console.warn('CONFIG.TOTAL_BUDGET 未定义，跳过渲染抄底资金速查表');
        return;
    }

    let totalReserve = 0;
    let totalTier1 = 0;
    let totalTier2 = 0;
    let totalTier3 = 0;

    CONFIG.COINS.forEach(coin => {
        // 根据总预算和仓位占比计算该币种抄底备用金
        const totalAmount = CONFIG.TOTAL_BUDGET * (coin.ratio / 100);
        const reserve = totalAmount * 0.45; // 抄底备用金

        const tier1 = reserve * CONFIG.TIER_RATIOS[0]; // 20%
        const tier2 = reserve * CONFIG.TIER_RATIOS[1]; // 30%
        const tier3 = reserve * CONFIG.TIER_RATIOS[2]; // 50%

        totalReserve += reserve;
        totalTier1 += tier1;
        totalTier2 += tier2;
        totalTier3 += tier3;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td style="font-weight:500;">${coin.name}</td>
            <td>${formatCurrency(reserve)}</td>
            <td>${formatCurrency(tier1)}</td>
            <td>${formatCurrency(tier2)}</td>
            <td>${formatCurrency(tier3)}</td>
        `;
        tbody.appendChild(tr);
    });

    // 更新总计行
    const totalFundsDisplay = document.getElementById('totalFundsDisplay');
    if (totalFundsDisplay) {
        totalFundsDisplay.innerHTML = `
            <div class="fund-item"><div class="fund-label">💰 总抄底备用金</div><div class="fund-value">${formatCurrency(totalReserve)}</div></div>
            <div class="fund-item"><div class="fund-label">📌 第一档总额 (20%)</div><div class="fund-value">${formatCurrency(totalTier1)}</div></div>
            <div class="fund-item"><div class="fund-label">⚡ 第二档总额 (30%)</div><div class="fund-value">${formatCurrency(totalTier2)}</div></div>
            <div class="fund-item"><div class="fund-label">🔥 第三档总额 (50%)</div><div class="fund-value">${formatCurrency(totalTier3)}</div></div>
        `;
    }
}

// 辅助函数：格式化百分比
function formatRatio(ratio) {
    return `${ratio}%`;
}