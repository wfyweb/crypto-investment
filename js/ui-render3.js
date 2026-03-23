// UI渲染方法 - 第三部分
// 包含：周期统计表格渲染

/**
 * 根据仓位占比计算每周计划投入金额（基于定投池55%）
 * @returns {Object} 各币种每周计划投入金额
 */
function calculateWeeklyPlan() {
    // 从配置文件获取总预算、定投比例和定投周期
    const totalBudget = CONFIG.TOTAL_BUDGET;
    const dingtouRatio = CONFIG.DINGTOU_RATIO;
    const totalWeeks = CONFIG.INVESTMENT_PERIOD_WEEKS;

    // 定投池总额 = 总预算 × 定投比例
    const dingtouPool = totalBudget * dingtouRatio;  // 130000 × 0.55 = 71500

    // 每周定投总额 = 定投池 / 定投周数
    const weeklyTotal = dingtouPool / totalWeeks;

    // 根据各币种仓位占比计算每周计划投入
    const weeklyPlan = {};

    CONFIG.COINS.forEach(coin => {
        weeklyPlan[coin.name] = {
            amount: weeklyTotal * (coin.ratio / 100), // 该币种每周计划投入金额
            ratio: coin.ratio // 仓位占比
        };
    });

    return weeklyPlan;
}

/**
 * 渲染周期统计表格（固定显示6个月/24周，带仓位占比计算）
 */
function renderPeriodTable() {
    const tbody = document.getElementById('periodTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // 计算每周计划投入
    const weeklyPlan = calculateWeeklyPlan();
    // 每周总计划投入
    const weeklyTotalPlan = Object.values(weeklyPlan).reduce((sum, item) => sum + item.amount, 0);
    
    let cumulativeActualTotal = 0; // 实际累计投入
    let cumulativePlanTotal = 0;   // 计划累计投入
    
    if (APP_STATE.currentPeriod === 'week') {
        // 周度视图 - 固定显示配置的总周数
        for (let week = 1; week <= CONFIG.INVESTMENT_PERIOD_WEEKS; week++) {
            // 查找该周的实际记录
            const log = APP_STATE.investmentLogs.find(item => item.week === week);
            
            // 累计计划投入
            cumulativePlanTotal += weeklyTotalPlan;
            
            // 计算单周数据
            let btcInvest = 0;
            let clrcInvest = 0;
            let ethInvest = 0;
            let solInvest = 0;
            let uniInvest = 0;
            let weekActualTotal = 0;
            let isActualData = false;
            
            if (log) {
                // 使用实际投入数据
                btcInvest = log.btc.price * log.btc.amount;
                clrcInvest = log.clrc.price * log.clrc.amount;
                ethInvest = log.eth.price * log.eth.amount;
                solInvest = log.sol.price * log.sol.amount;
                uniInvest = log.uni.price * log.uni.amount;
                weekActualTotal = log.total;
                cumulativeActualTotal += weekActualTotal;
                isActualData = true;
            } else {
                // 使用计划投入数据（根据仓位占比）
                btcInvest = weeklyPlan.BTC.amount;
                clrcInvest = weeklyPlan.CLRC.amount;
                ethInvest = weeklyPlan.ETH.amount;
                solInvest = weeklyPlan.SOL.amount;
                uniInvest = weeklyPlan.UNI.amount;
                weekActualTotal = weeklyTotalPlan;
            }
            
            // 创建行
            const tr = document.createElement('tr');
            
            // 样式区分：实际数据(蓝色)、计划数据(灰色)
            if (isActualData) {
                tr.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
                tr.title = '实际投入数据';
            } else {
                tr.style.backgroundColor = 'rgba(209, 213, 219, 0.1)';
                tr.title = '计划投入数据（按仓位占比）';
            }
            
            // 渲染单元格（计划数据显示为 计划值/占比%）
            tr.innerHTML = `
                <td>第${week}周</td>
                <td>${formatCurrency(btcInvest)} <small>(${weeklyPlan.BTC.ratio}%)</small></td>
                <td>${formatCurrency(clrcInvest)} <small>(${weeklyPlan.CLRC.ratio}%)</small></td>
                <td>${formatCurrency(ethInvest)} <small>(${weeklyPlan.ETH.ratio}%)</small></td>
                <td>${formatCurrency(solInvest)} <small>(${weeklyPlan.SOL.ratio}%)</small></td>
                <td>${formatCurrency(uniInvest)} <small>(${weeklyPlan.UNI.ratio}%)</small></td>
                <td>${formatCurrency(weekActualTotal)}</td>
                <td>
                    实际: ${formatCurrency(cumulativeActualTotal)}<br>
                    计划: ${formatCurrency(cumulativePlanTotal)}
                </td>
            `;
            
            tbody.appendChild(tr);
        }
    } else {
        // 月度视图 - 支持小数月份（如6.5个月）
        const totalMonths = CONFIG.INVESTMENT_PERIOD_MONTHS;
        let currentWeek = 1;

        for (let month = 1; month <= Math.ceil(totalMonths); month++) {
            // 计算该月对应的周数（最后一个月可能是部分周）
            const weeksInMonth = (month === Math.ceil(totalMonths))
                ? CONFIG.INVESTMENT_PERIOD_WEEKS - currentWeek + 1
                : 4;

            const endWeek = currentWeek + weeksInMonth - 1;
            const monthLabel = (month === Math.ceil(totalMonths) && totalMonths % 1 !== 0)
                ? `第${month}个月 (仅${weeksInMonth}周)`
                : `第${month}个月`;

            // 该月计划总投入
            const monthPlanTotal = weeklyTotalPlan * weeksInMonth;
            cumulativePlanTotal += monthPlanTotal;

            // 汇总该月实际数据
            let btcInvest = 0;
            let clrcInvest = 0;
            let ethInvest = 0;
            let solInvest = 0;
            let uniInvest = 0;
            let monthActualTotal = 0;
            let hasActualData = false;

            // 遍历该月的所有周
            for (let week = currentWeek; week <= endWeek; week++) {
                const log = APP_STATE.investmentLogs.find(item => item.week === week);
                if (log) {
                    // 累加实际数据
                    btcInvest += log.btc.price * log.btc.amount;
                    clrcInvest += log.clrc.price * log.clrc.amount;
                    ethInvest += log.eth.price * log.eth.amount;
                    solInvest += log.sol.price * log.sol.amount;
                    uniInvest += log.uni.price * log.uni.amount;
                    monthActualTotal += log.total;
                    hasActualData = true;
                } else {
                    // 累加计划数据
                    btcInvest += weeklyPlan.BTC.amount;
                    clrcInvest += weeklyPlan.CLRC.amount;
                    ethInvest += weeklyPlan.ETH.amount;
                    solInvest += weeklyPlan.SOL.amount;
                    uniInvest += weeklyPlan.UNI.amount;
                }
            }

            // 如果没有任何实际数据，使用计划总额
            if (!hasActualData) {
                monthActualTotal = monthPlanTotal;
            } else {
                cumulativeActualTotal += monthActualTotal;
            }

            // 创建行
            const tr = document.createElement('tr');

            // 样式区分
            if (hasActualData) {
                tr.style.backgroundColor = 'rgba(59, 130, 246, 0.05)';
                tr.title = '包含实际投入数据';
            } else {
                tr.style.backgroundColor = 'rgba(209, 213, 219, 0.1)';
                tr.title = '计划投入数据（按仓位占比）';
            }

            tr.innerHTML = `
                <td>${monthLabel}</td>
                <td>${formatCurrency(btcInvest)} <small>(${weeklyPlan.BTC.ratio}%)</small></td>
                <td>${formatCurrency(clrcInvest)} <small>(${weeklyPlan.CLRC.ratio}%)</small></td>
                <td>${formatCurrency(ethInvest)} <small>(${weeklyPlan.ETH.ratio}%)</small></td>
                <td>${formatCurrency(solInvest)} <small>(${weeklyPlan.SOL.ratio}%)</small></td>
                <td>${formatCurrency(uniInvest)} <small>(${weeklyPlan.UNI.ratio}%)</small></td>
                <td>${formatCurrency(monthActualTotal)}</td>
                <td>
                    实际: ${formatCurrency(cumulativeActualTotal)}<br>
                    计划: ${formatCurrency(cumulativePlanTotal)}
                </td>
            `;

            tbody.appendChild(tr);
            currentWeek = endWeek + 1;
        }
    }
}