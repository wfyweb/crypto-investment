// 数据处理和持久化相关方法

/**
 * 货币转换
 * @param {number} value - 金额（CNY）
 * @param {string} toCurrency - 目标货币单位
 * @returns {number} 转换后的金额
 */
function convertCurrency(value, toCurrency = APP_STATE.currentCurrency) {
    if (toCurrency === 'U') {
        return value / CONFIG.EXCHANGE_RATE;
    }
    return value; // CNY
}

/**
 * 格式化货币显示
 * @param {number} value - 金额（CNY）
 * @returns {string} 格式化后的金额字符串
 */
function formatCurrency(value) {
    // 安全检查：如果值为 null、undefined 或 NaN，返回默认值
    if (value === null || value === undefined || isNaN(value)) {
        return '-';
    }
    const converted = convertCurrency(value);
    return converted.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }) + ' ' + CONFIG.CURRENCY_SYMBOLS[APP_STATE.currentCurrency];
}

/**
 * 格式化百分比
 * @param {number} ratio - 比率（0-100）
 * @returns {string} 格式化后的百分比字符串
 */
function formatRatio(ratio) {
    return `${ratio}%`;
}

/**
 * 更新总预算显示
 */
function updateTotalBudgetDisplay() {
    try {
        const totalBudgetEl = document.getElementById('totalBudgetDisplay');
        const totalBudgetUnitEl = document.getElementById('totalBudgetUnit');
        if (totalBudgetEl && totalBudgetUnitEl && CONFIG && CONFIG.TOTAL_BUDGET !== undefined) {
            const converted = convertCurrency(CONFIG.TOTAL_BUDGET);
            if (converted !== null && converted !== undefined && !isNaN(converted)) {
                totalBudgetEl.textContent = converted.toLocaleString(undefined, {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0
                });
                totalBudgetUnitEl.textContent = CONFIG.CURRENCY_SYMBOLS[APP_STATE.currentCurrency];
            }
        }
    } catch (error) {
        console.warn('更新总预算显示失败:', error);
    }
}

/**
 * 显示提示消息
 * @param {string} msg - 消息内容
 * @param {string} type - 消息类型：success/warning/error/default
 */
function showToast(msg, type = 'success') {
    let toast = document.getElementById('dynamicToast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'dynamicToast';
        toast.style.position = 'fixed';
        toast.style.bottom = '20px';
        toast.style.left = '50%';
        toast.style.transform = 'translateX(-50%)';
        toast.style.padding = '8px 20px';
        toast.style.borderRadius = '40px';
        toast.style.fontSize = '0.8rem';
        toast.style.zIndex = '1000';
        toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
        document.body.appendChild(toast);
    }

    // 设置样式
    const themeColors = {
        success: 'var(--success-color)',
        warning: 'var(--warning-color)',
        error: 'var(--danger-color)',
        default: 'var(--accent-color)'
    };
    
    toast.style.backgroundColor = themeColors[type] || themeColors.default;
    toast.style.color = 'white';
    toast.textContent = msg;
    toast.style.opacity = '1';
    
    // 自动消失
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.5s';
    }, 2000);
}

/**
 * 从本地存储加载数据
 */
function loadFromLocal() {
    try {
        // 加载基准价格
        const savedBasis = localStorage.getItem("crypto_basis_prices_v2");
        if (savedBasis) {
            APP_STATE.basisPrices = JSON.parse(savedBasis);
        }
        
        // 加载定投记录
        const savedLogs = localStorage.getItem("crypto_investment_logs");
        if (savedLogs) {
            APP_STATE.investmentLogs = JSON.parse(savedLogs);
            APP_STATE.currentWeek = APP_STATE.investmentLogs.length;
            document.getElementById('currentWeek').textContent = APP_STATE.currentWeek;
            document.getElementById('remainingWeeks').textContent = `${26 - APP_STATE.currentWeek} 周`;
        }
        
        // 加载提醒设置
        const savedReminders = localStorage.getItem("crypto_reminder_settings");
        if (savedReminders) {
            APP_STATE.reminder.settings = JSON.parse(savedReminders);
            document.getElementById('dingTouReminderSwitch').checked = APP_STATE.reminder.settings.dingTouEnabled;
            document.getElementById('chaoDiReminderSwitch').checked = APP_STATE.reminder.settings.chaoDiEnabled;
            document.getElementById('dingTouReminderTime').value = APP_STATE.reminder.settings.dingTouTime;
        }

        // 加载主题设置
        const savedTheme = localStorage.getItem('investment_theme');
        if (savedTheme) {
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-theme');
                document.getElementById('themeSwitch').checked = true;
                document.getElementById('themeText').textContent = '黑夜模式';
            }
        } else {
            // 默认黑夜模式（首次访问时）
            document.body.classList.add('dark-theme');
            document.getElementById('themeSwitch').checked = true;
            document.getElementById('themeText').textContent = '黑夜模式';
            localStorage.setItem('investment_theme', 'dark');
        }

        // 初始化总预算显示
        updateTotalBudgetDisplay();
    } catch (e) {
        console.warn('加载本地数据失败:', e);
        showToast('⚠️ 加载本地数据失败，使用默认配置', 'warning');
    }
}

/**
 * 保存数据到本地存储
 */
function saveToLocal() {
    try {
        localStorage.setItem("crypto_basis_prices_v2", JSON.stringify(APP_STATE.basisPrices));
        localStorage.setItem("crypto_investment_logs", JSON.stringify(APP_STATE.investmentLogs));
        localStorage.setItem("crypto_reminder_settings", JSON.stringify(APP_STATE.reminder.settings));
        showToast("✅ 数据已保存", 'success');
    } catch (e) {
        console.warn('保存数据失败:', e);
        showToast('❌ 保存数据失败', 'error');
    }
}

/**
 * 重置所有数据
 */
function resetAllData() {
    if (confirm("确定要重置所有数据吗？此操作不可恢复！")) {
        // 重置基准价格
        APP_STATE.basisPrices = {
            BTC: null,
            CLRC: null,
            ETH: null,
            Solana: null,
            UNI: null
        };
        
        // 重置定投记录
        APP_STATE.investmentLogs = [{
            week: 1,
            btc: { price: 0, amount: 0 },
            eth: { price: 0, amount: 0 },
            clrc: { price: 0, amount: 0 },
            sol: { price: 0, amount: 0 },
            uni: { price: 0, amount: 0 },
            total: 0
        }];
        APP_STATE.currentWeek = 1;
        document.getElementById('currentWeek').textContent = APP_STATE.currentWeek;
        document.getElementById('remainingWeeks').textContent = "25 周";
        
        // 重置提醒设置
        APP_STATE.reminder.settings = {
            dingTouEnabled: false,
            dingTouTime: '',
            chaoDiEnabled: false,
            notifiedPrices: {}
        };
        document.getElementById('dingTouReminderSwitch').checked = false;
        document.getElementById('chaoDiReminderSwitch').checked = false;
        document.getElementById('dingTouReminderTime').value = '';
        
        // 清除定时器
        if (APP_STATE.reminder.dingTouReminderTimer) {
            clearTimeout(APP_STATE.reminder.dingTouReminderTimer);
            APP_STATE.reminder.dingTouReminderTimer = null;
        }
        if (APP_STATE.reminder.chaoDiReminderCheckTimer) {
            clearInterval(APP_STATE.reminder.chaoDiReminderCheckTimer);
            APP_STATE.reminder.chaoDiReminderCheckTimer = null;
        }
        
        // 刷新UI
        refreshAllTables();
        saveToLocal();
        showToast("⟳ 已重置所有数据", 'warning');
    }
}

/**
 * 计算平均成本
 */
function calculateAvgCost() {
    // 计算BTC平均成本
    let btcTotalAmount = 0;
    let btcTotalCost = 0;
    APP_STATE.investmentLogs.forEach(log => {
        if (log.btc.price > 0 && log.btc.amount > 0) {
            btcTotalAmount += log.btc.amount;
            btcTotalCost += log.btc.price * log.btc.amount;
        }
    });
    const btcAvgCost = btcTotalAmount > 0 ? formatCurrency(btcTotalCost / btcTotalAmount) : "-";
    document.getElementById('btcAvgCost').textContent = btcAvgCost;
    
    // 计算ETH平均成本
    let ethTotalAmount = 0;
    let ethTotalCost = 0;
    APP_STATE.investmentLogs.forEach(log => {
        if (log.eth.price > 0 && log.eth.amount > 0) {
            ethTotalAmount += log.eth.amount;
            ethTotalCost += log.eth.price * log.eth.amount;
        }
    });
    const ethAvgCost = ethTotalAmount > 0 ? formatCurrency(ethTotalCost / ethTotalAmount) : "-";
    document.getElementById('ethAvgCost').textContent = ethAvgCost;
}

/**
 * 获取每周定投计划（基于总仓位55%动态计算）
 * @returns {Object} 各币种每周投入金额
 */
function getWeeklyInvestmentPlan() {
    // 定投池总额 = 总预算 × 定投比例
    const dingtouPool = CONFIG.TOTAL_BUDGET * CONFIG.DINGTOU_RATIO;

    // 每周定投总额 = 定投池 / 定投周数
    const weeklyTotal = dingtouPool / CONFIG.INVESTMENT_PERIOD_WEEKS;

    // 根据各币种仓位占比计算
    const weeklyPlan = {};
    CONFIG.COINS.forEach(coin => {
        weeklyPlan[coin.name] = weeklyTotal * (coin.ratio / 100);
    });

    return weeklyPlan;
}

/**
 * 初始化价格输入监听，自动计算数量
 */
function initPriceInputListeners() {
    const weeklyPlan = getWeeklyInvestmentPlan();

    const priceInputs = [
        { priceId: 'btcWeekPrice', amountId: 'btcWeekAmount', investment: weeklyPlan.BTC },
        { priceId: 'ethWeekPrice', amountId: 'ethWeekAmount', investment: weeklyPlan.ETH },
        { priceId: 'clrcWeekPrice', amountId: 'clrcWeekAmount', investment: weeklyPlan.CLRC },
        { priceId: 'solWeekPrice', amountId: 'solWeekAmount', investment: weeklyPlan.SOL },
        { priceId: 'uniWeekPrice', amountId: 'uniWeekAmount', investment: weeklyPlan.UNI }
    ];

    priceInputs.forEach(({ priceId, amountId, investment }) => {
        const priceInput = document.getElementById(priceId);
        const amountInput = document.getElementById(amountId);

        if (priceInput && amountInput) {
            priceInput.addEventListener('input', function() {
                const price = parseFloat(this.value);
                if (price > 0) {
                    const amount = investment / price;
                    amountInput.value = amount.toFixed(6);
                } else {
                    amountInput.value = '';
                }
            });
        }
    });
}

/**
 * 添加新的定投记录
 */
function addNewInvestmentLog() {
    // 获取价格输入值
    const btcPrice = parseFloat(document.getElementById('btcWeekPrice').value) || 0;
    const ethPrice = parseFloat(document.getElementById('ethWeekPrice').value) || 0;
    const clrcPrice = parseFloat(document.getElementById('clrcWeekPrice').value) || 0;
    const solPrice = parseFloat(document.getElementById('solWeekPrice').value) || 0;
    const uniPrice = parseFloat(document.getElementById('uniWeekPrice').value) || 0;

    // 验证输入
    if (btcPrice <= 0 && ethPrice <= 0 && clrcPrice <= 0 && solPrice <= 0 && uniPrice <= 0) {
        showToast('⚠️ 请至少输入一个币种的价格', 'warning');
        return;
    }

    // 获取每周定投计划（基于总仓位55%动态计算）
    const weeklyPlan = getWeeklyInvestmentPlan();

    // 根据价格和预设金额计算数量
    const btcAmount = btcPrice > 0 ? weeklyPlan.BTC / btcPrice : 0;
    const ethAmount = ethPrice > 0 ? weeklyPlan.ETH / ethPrice : 0;
    const clrcAmount = clrcPrice > 0 ? weeklyPlan.CLRC / clrcPrice : 0;
    const solAmount = solPrice > 0 ? weeklyPlan.SOL / solPrice : 0;
    const uniAmount = uniPrice > 0 ? weeklyPlan.UNI / uniPrice : 0;

    // 计算实际投入金额（使用动态计算的金额）
    const total = weeklyPlan.BTC + weeklyPlan.CLRC +
                  weeklyPlan.ETH + weeklyPlan.SOL +
                  weeklyPlan.UNI;

    // 创建新记录
    const newWeek = APP_STATE.currentWeek + 1;
    const newLog = {
        week: newWeek,
        btc: { price: btcPrice, amount: btcAmount, investment: btcPrice > 0 ? weeklyPlan.BTC : 0 },
        eth: { price: ethPrice, amount: ethAmount, investment: ethPrice > 0 ? weeklyPlan.ETH : 0 },
        clrc: { price: clrcPrice, amount: clrcAmount, investment: clrcPrice > 0 ? weeklyPlan.CLRC : 0 },
        sol: { price: solPrice, amount: solAmount, investment: solPrice > 0 ? weeklyPlan.SOL : 0 },
        uni: { price: uniPrice, amount: uniAmount, investment: uniPrice > 0 ? weeklyPlan.UNI : 0 },
        total: total
    };

    // 添加到记录列表
    APP_STATE.investmentLogs.push(newLog);
    APP_STATE.currentWeek = newWeek;

    // 更新UI
    document.getElementById('currentWeek').textContent = APP_STATE.currentWeek;
    document.getElementById('remainingWeeks').textContent = `${26 - APP_STATE.currentWeek} 周`;

    // 清空输入框
    document.getElementById('btcWeekPrice').value = '';
    document.getElementById('btcWeekAmount').value = '';
    document.getElementById('ethWeekPrice').value = '';
    document.getElementById('ethWeekAmount').value = '';
    document.getElementById('clrcWeekPrice').value = '';
    document.getElementById('clrcWeekAmount').value = '';
    document.getElementById('solWeekPrice').value = '';
    document.getElementById('solWeekAmount').value = '';
    document.getElementById('uniWeekPrice').value = '';
    document.getElementById('uniWeekAmount').value = '';

    // 重新渲染
    renderInvestmentLog();
    renderPeriodTable();
    saveToLocal();

    showToast(`✅ 已添加第${newWeek}周定投记录`, 'success');
}