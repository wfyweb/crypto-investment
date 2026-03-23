// 提醒功能相关方法
// 包含：定投提醒、价格提醒、通知权限申请

/**
 * 初始化提醒功能
 */
function initReminderFunctions() {
    // 绑定提醒开关事件
    bindReminderSwitchEvents();
    
    // 绑定通知权限申请按钮
    document.getElementById('requestNotificationBtn').addEventListener('click', requestNotificationPermission);
    
    // 如果已有提醒设置，启动对应的定时器
    if (APP_STATE.reminder.settings.dingTouEnabled && APP_STATE.reminder.settings.dingTouTime) {
        startDingTouReminder();
    }
    
    if (APP_STATE.reminder.settings.chaoDiEnabled) {
        startChaoDiPriceChecker();
    }
}

/**
 * 绑定提醒开关事件
 */
function bindReminderSwitchEvents() {
    // 定投提醒开关
    document.getElementById('dingTouReminderSwitch').addEventListener('change', function(e) {
        APP_STATE.reminder.settings.dingTouEnabled = e.target.checked;
        
        if (e.target.checked) {
            // 开启提醒
            const reminderTime = document.getElementById('dingTouReminderTime').value;
            if (reminderTime) {
                startDingTouReminder();
                showToast('✅ 已开启每周定投提醒', 'success');
            } else {
                // 未设置时间
                e.target.checked = false;
                APP_STATE.reminder.settings.dingTouEnabled = false;
                showToast('⚠️ 请先设置提醒时间', 'warning');
            }
        } else {
            // 关闭提醒
            stopDingTouReminder();
            showToast('❌ 已关闭每周定投提醒', 'warning');
        }
        
        saveToLocal();
    });
    
    // 抄底价格提醒开关
    document.getElementById('chaoDiReminderSwitch').addEventListener('change', function(e) {
        APP_STATE.reminder.settings.chaoDiEnabled = e.target.checked;
        
        if (e.target.checked) {
            // 开启价格检查
            startChaoDiPriceChecker();
            showToast('✅ 已开启抄底价格提醒', 'success');
        } else {
            // 关闭价格检查
            stopChaoDiPriceChecker();
            showToast('❌ 已关闭抄底价格提醒', 'warning');
        }
        
        saveToLocal();
    });
    
    // 提醒时间变更事件
    document.getElementById('dingTouReminderTime').addEventListener('change', function(e) {
        APP_STATE.reminder.settings.dingTouTime = e.target.value;
        
        // 如果已开启提醒，重启定时器
        if (APP_STATE.reminder.settings.dingTouEnabled) {
            stopDingTouReminder();
            startDingTouReminder();
            showToast('🔄 已更新定投提醒时间', 'success');
        }
        
        saveToLocal();
    });
}

/**
 * 申请通知权限
 */
function requestNotificationPermission() {
    // 检查浏览器是否支持通知
    if (!("Notification" in window)) {
        showToast('❌ 您的浏览器不支持桌面通知', 'error');
        return;
    }
    
    // 申请权限
    Notification.requestPermission().then(function(permission) {
        if (permission === "granted") {
            showToast('✅ 通知权限已授予', 'success');
        } else if (permission === "denied") {
            showToast('❌ 通知权限已拒绝，将无法收到提醒', 'error');
        } else {
            showToast('⚠️ 通知权限被关闭', 'warning');
        }
    });
}

/**
 * 启动定投提醒定时器
 */
function startDingTouReminder() {
    // 停止现有定时器
    stopDingTouReminder();
    
    const reminderTime = APP_STATE.reminder.settings.dingTouTime;
    if (!reminderTime) return;
    
    // 计算下次提醒时间
    const now = new Date();
    const reminderDate = new Date(reminderTime);
    
    // 如果设置的时间已过，设置为下周同一时间
    if (reminderDate <= now) {
        reminderDate.setDate(reminderDate.getDate() + 7);
    }
    
    // 计算时间差（毫秒）
    const timeDiff = reminderDate - now;
    
    // 设置定时器
    APP_STATE.reminder.dingTouReminderTimer = setTimeout(function() {
        // 显示通知
        showNotification(
            '📅 定投提醒',
            '到了您设置的定投时间，请执行本周定投操作！',
            'dingtou'
        );
        
        // 提醒后，自动设置下周提醒
        startDingTouReminder();
    }, timeDiff);
    
    // 提示下次提醒时间
    const nextReminderStr = reminderDate.toLocaleString();
    showToast(`⏰ 下次定投提醒时间：${nextReminderStr}`, 'success');
}

/**
 * 停止定投提醒定时器
 */
function stopDingTouReminder() {
    if (APP_STATE.reminder.dingTouReminderTimer) {
        clearTimeout(APP_STATE.reminder.dingTouReminderTimer);
        APP_STATE.reminder.dingTouReminderTimer = null;
    }
}

/**
 * 启动抄底价格检查器
 */
function startChaoDiPriceChecker() {
    // 停止现有检查器
    stopChaoDiPriceChecker();
    
    // 设置定时检查（每分钟检查一次）
    APP_STATE.reminder.chaoDiReminderCheckTimer = setInterval(function() {
        checkChaoDiPrices();
    }, 60000);
    
    // 立即执行一次检查
    checkChaoDiPrices();
}

/**
 * 停止抄底价格检查器
 */
function stopChaoDiPriceChecker() {
    if (APP_STATE.reminder.chaoDiReminderCheckTimer) {
        clearInterval(APP_STATE.reminder.chaoDiReminderCheckTimer);
        APP_STATE.reminder.chaoDiReminderCheckTimer = null;
    }
}

/**
 * 检查抄底价格
 * 这里模拟价格检查，实际使用时需要替换为真实的价格接口
 */
function checkChaoDiPrices() {
    // 模拟当前市场价格（实际项目中替换为真实API调用）
    const mockMarketPrices = {
        BTC: Math.random() * 100000,
        ETH: Math.random() * 5000,
        CLRC: Math.random() * 100,
        SOL: Math.random() * 200,
        UNI: Math.random() * 100
    };
    
    // 检查每个币种是否达到抄底价格
    CONFIG.COINS.forEach(coin => {
        const basisPrice = APP_STATE.basisPrices[coin.symbol];
        if (!basisPrice) return;
        
        // 抄底价格 = 基准价格 * 触发比例（取第三档 50%）
        const chaoDiPrice = basisPrice * coin.thirdMulti;
        const currentPrice = mockMarketPrices[coin.name] || 0;
        
        // 如果当前价格低于等于抄底价格，且未发送过通知
        if (currentPrice <= chaoDiPrice && !APP_STATE.reminder.settings.notifiedPrices[coin.symbol]) {
            // 标记已通知
            APP_STATE.reminder.settings.notifiedPrices[coin.symbol] = true;
            
            // 显示通知
            showNotification(
                `🎯 ${coin.name} 抄底提醒`,
                `${coin.name} 当前价格 ${currentPrice.toFixed(2)} 已低于抄底价格 ${chaoDiPrice.toFixed(2)}，可以抄底！`,
                'chaodi'
            );
            
            saveToLocal();
        }
        
        // 如果价格恢复，清除通知标记
        if (currentPrice > chaoDiPrice && APP_STATE.reminder.settings.notifiedPrices[coin.symbol]) {
            delete APP_STATE.reminder.settings.notifiedPrices[coin.symbol];
            saveToLocal();
        }
    });
}

/**
 * 显示桌面通知
 * @param {string} title - 通知标题
 * @param {string} body - 通知内容
 * @param {string} tag - 通知标签（用于区分不同类型）
 */
function showNotification(title, body, tag) {
    // 检查通知权限
    if (Notification.permission !== "granted") {
        // 如果没有权限，尝试申请
        Notification.requestPermission();
        return;
    }
    
    // 创建通知
    const notification = new Notification(title, {
        body: body,
        tag: tag,
        icon: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MCIgaGVpZ2h0PSI4MCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIj48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIxMCI+PC9jaXJjbGU+PGxpbmUgeDE9IjEyIiB5MT0iMiIgeDI9IjEyIiB5Mj0iMTIiPjwvbGluZT48bGluZSB4MT0iMTIiIHkxPSIxMiIgeDI9IjIwLjQiIHkyPSIxOS42Ij48L2xpbmU+PGxpbmUgeDE9IjEyIiB5MT0iMTIiIHgyPSIzLjYiIHkyPSIxOS42Ij48L2xpbmU+PC9zdmc+'
    });
    
    // 点击通知聚焦页面
    notification.onclick = function() {
        window.focus();
        this.close();
    };
    
    // 自动关闭
    setTimeout(() => {
        notification.close();
    }, 10000);
}