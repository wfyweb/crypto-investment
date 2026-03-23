// 主入口文件
// 负责初始化所有功能、绑定全局事件

/**
 * 初始化应用
 */
function initApp() {
    console.log('🚀 加密货币投资策略工具初始化中...');
    
    // 1. 加载本地数据
    loadFromLocal();
    
    // 2. 初始化主题切换
    initThemeSwitch();
    
    // 3. 初始化货币单位切换
    initCurrencySwitch();
    
    // 4. 初始化周期切换
    initPeriodSwitch();
    
    // 5. 初始化按钮事件
    initButtonEvents();

    // 6. 初始化价格输入监听
    initPriceInputListeners();

    // 7. 初始化提醒功能
    initReminderFunctions();

    // 8. 渲染所有表格
    refreshAllTables();
    
    console.log('✅ 应用初始化完成');
    showToast('👋 欢迎使用加密货币投资策略工具', 'success');
}

/**
 * 初始化主题切换
 */
function initThemeSwitch() {
    const themeSwitch = document.getElementById('themeSwitch');
    const themeText = document.getElementById('themeText');
    
    // 绑定切换事件
    themeSwitch.addEventListener('change', function(e) {
        if (e.target.checked) {
            document.body.classList.add('dark-theme');
            themeText.textContent = '黑夜模式';
            localStorage.setItem('investment_theme', 'dark');
            showToast('🌙 已切换到黑夜模式', 'success');
        } else {
            document.body.classList.remove('dark-theme');
            themeText.textContent = '白天模式';
            localStorage.setItem('investment_theme', 'light');
            showToast('☀️ 已切换到白天模式', 'success');
        }
    });
}

/**
 * 初始化货币单位切换
 */
function initCurrencySwitch() {
    const currencyU = document.getElementById('currencyU');
    const currencyCny = document.getElementById('currencyCny');
    
    // 绑定U币切换
    currencyU.addEventListener('click', function() {
        if (APP_STATE.currentCurrency !== 'U') {
            APP_STATE.currentCurrency = 'U';
            currencyU.classList.add('active');
            currencyCny.classList.remove('active');
            refreshAllTables();
            showToast('💱 已切换为U币计价', 'success');
        }
    });
    
    // 绑定CNY切换
    currencyCny.addEventListener('click', function() {
        if (APP_STATE.currentCurrency !== 'CNY') {
            APP_STATE.currentCurrency = 'CNY';
            currencyCny.classList.add('active');
            currencyU.classList.remove('active');
            refreshAllTables();
            showToast('💱 已切换为人民币计价', 'success');
        }
    });
}

/**
 * 初始化周期切换
 */
function initPeriodSwitch() {
    const weekBtn = document.getElementById('weekPeriodBtn');
    const monthBtn = document.getElementById('monthPeriodBtn');
    
    // 绑定周度切换
    weekBtn.addEventListener('click', function() {
        if (APP_STATE.currentPeriod !== 'week') {
            APP_STATE.currentPeriod = 'week';
            weekBtn.classList.add('active');
            monthBtn.classList.remove('active');
            renderPeriodTable();
            showToast('📅 已切换为周度视图', 'success');
        }
    });
    
    // 绑定月度切换
    monthBtn.addEventListener('click', function() {
        if (APP_STATE.currentPeriod !== 'month') {
            APP_STATE.currentPeriod = 'month';
            monthBtn.classList.add('active');
            weekBtn.classList.remove('active');
            renderPeriodTable();
            showToast('📆 已切换为月度视图', 'success');
        }
    });
}

/**
 * 初始化按钮事件
 */
function initButtonEvents() {
    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', saveToLocal);
    
    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', resetAllData);
    
    // 添加定投记录按钮
    document.getElementById('addLogBtn').addEventListener('click', addNewInvestmentLog);
}

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', initApp);

// 全局错误捕获
window.addEventListener('error', function(e) {
    console.error('❌ 全局错误:', e.error);
    showToast(`⚠️ 发生错误：${e.message}`, 'error');
});