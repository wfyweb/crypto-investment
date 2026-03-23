// UI渲染方法 - 第二部分
// 包含：触发价格表、基准价格更新、定投记录渲染

/**
 * 渲染触发价格表
 */
function renderPriceTable() {
    const tbody = document.getElementById('priceTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    CONFIG.COINS.forEach(coin => {
        const basisPrice = APP_STATE.basisPrices[coin.symbol] || '';
        
        // 计算触发价格
        let tier1Price = '-';
        let tier2Price = '-';
        let tier3Price = '-';
        
        if (basisPrice && !isNaN(basisPrice) && basisPrice > 0) {
            tier1Price = formatCurrency(basisPrice * coin.firstMulti);
            tier2Price = formatCurrency(basisPrice * coin.secondMulti);
            tier3Price = formatCurrency(basisPrice * coin.thirdMulti);
        }
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="coin-cell">${coin.name}<br><span style="font-size:0.65rem; color:var(--text-secondary);">${coin.firstMulti === 0.85 ? '-15% / -30% / -50%' : '-20% / -40% / -60%'}</span></td>
            <td><input type="number" step="any" placeholder="输入成交价" class="basis-input" data-symbol="${coin.symbol}" value="${basisPrice}" style="font-family: monospace;"></td>
            <td><span class="trigger-price" data-tier="0" data-symbol="${coin.symbol}">${tier1Price}</span></td>
            <td><span class="trigger-price" data-tier="1" data-symbol="${coin.symbol}">${tier2Price}</span></td>
            <td><span class="trigger-price" data-tier="2" data-symbol="${coin.symbol}">${tier3Price}</span></td>
            <td style="font-weight:500;">${formatCurrency(coin.reserve)}</td>
        `;
        tbody.appendChild(tr);
    });
    
    // 绑定输入事件
    document.querySelectorAll('.basis-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const symbol = input.getAttribute('data-symbol');
            updateBasisPrice(symbol, e.target.value);
        });
    });
}

/**
 * 更新基准价格并刷新触发价格
 * @param {string} symbol - 币种符号
 * @param {string} value - 输入值
 */
function updateBasisPrice(symbol, value) {
    const num = parseFloat(value);
    if (isNaN(num) || value === '') {
        APP_STATE.basisPrices[symbol] = null;
    } else {
        APP_STATE.basisPrices[symbol] = num;
    }
    
    // 更新对应触发价格显示
    const coin = CONFIG.COINS.find(c => c.symbol === symbol);
    if (coin && APP_STATE.basisPrices[symbol]) {
        document.querySelector(`.trigger-price[data-tier="0"][data-symbol="${symbol}"]`).textContent = 
            formatCurrency(APP_STATE.basisPrices[symbol] * coin.firstMulti);
        document.querySelector(`.trigger-price[data-tier="1"][data-symbol="${symbol}"]`).textContent = 
            formatCurrency(APP_STATE.basisPrices[symbol] * coin.secondMulti);
        document.querySelector(`.trigger-price[data-tier="2"][data-symbol="${symbol}"]`).textContent = 
            formatCurrency(APP_STATE.basisPrices[symbol] * coin.thirdMulti);
    } else {
        document.querySelector(`.trigger-price[data-tier="0"][data-symbol="${symbol}"]`).textContent = '-';
        document.querySelector(`.trigger-price[data-tier="1"][data-symbol="${symbol}"]`).textContent = '-';
        document.querySelector(`.trigger-price[data-tier="2"][data-symbol="${symbol}"]`).textContent = '-';
    }
}

/**
 * 绑定编辑事件
 */
function bindEditEvents() {
    // 编辑按钮
    document.querySelectorAll('.edit-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const week = parseInt(e.target.getAttribute('data-week'));
            APP_STATE.editingWeek = week;
            renderInvestmentLog();
            
            // 聚焦第一个输入框
            setTimeout(() => {
                const firstInput = document.getElementById(`edit-btc-price-${week}`);
                if (firstInput) firstInput.focus();
            }, 100);
        });
    });
    
    // 保存按钮
    document.querySelectorAll('.save-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const week = parseInt(e.target.getAttribute('data-week'));
            const logIndex = APP_STATE.investmentLogs.findIndex(log => log.week === week);
            
            if (logIndex !== -1) {
                // 获取输入值
                const btcPrice = parseFloat(document.getElementById(`edit-btc-price-${week}`).value) || 0;
                const btcAmount = parseFloat(document.getElementById(`edit-btc-amount-${week}`).value) || 0;
                const ethPrice = parseFloat(document.getElementById(`edit-eth-price-${week}`).value) || 0;
                const ethAmount = parseFloat(document.getElementById(`edit-eth-amount-${week}`).value) || 0;
                const clrcPrice = parseFloat(document.getElementById(`edit-clrc-price-${week}`).value) || 0;
                const clrcAmount = parseFloat(document.getElementById(`edit-clrc-amount-${week}`).value) || 0;
                const solPrice = parseFloat(document.getElementById(`edit-sol-price-${week}`).value) || 0;
                const solAmount = parseFloat(document.getElementById(`edit-sol-amount-${week}`).value) || 0;
                const uniPrice = parseFloat(document.getElementById(`edit-uni-price-${week}`).value) || 0;
                const uniAmount = parseFloat(document.getElementById(`edit-uni-amount-${week}`).value) || 0;
                
                // 计算总金额
                const total = (btcPrice * btcAmount) + (ethPrice * ethAmount) + (clrcPrice * clrcAmount) + (solPrice * solAmount) + (uniPrice * uniAmount);
                
                // 更新记录
                APP_STATE.investmentLogs[logIndex] = {
                    week: week,
                    btc: { price: btcPrice, amount: btcAmount },
                    eth: { price: ethPrice, amount: ethAmount },
                    clrc: { price: clrcPrice, amount: clrcAmount },
                    sol: { price: solPrice, amount: solAmount },
                    uni: { price: uniPrice, amount: uniAmount },
                    total: total
                };
                
                // 退出编辑状态
                APP_STATE.editingWeek = null;
                
                // 重新渲染
                renderInvestmentLog();
                renderPeriodTable();
                saveToLocal();
                
                showToast(`✅ 第${week}周记录已更新`, 'success');
            }
        });
    });
    
    // 取消按钮
    document.querySelectorAll('.cancel-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            APP_STATE.editingWeek = null;
            renderInvestmentLog();
        });
    });
    
    // 删除按钮
    document.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const week = parseInt(e.target.getAttribute('data-week'));
            if (confirm(`确定要删除第${week}周的定投记录吗？`)) {
                // 删除对应记录
                APP_STATE.investmentLogs = APP_STATE.investmentLogs.filter(log => log.week !== week);
                
                // 重新计算周数（保持连续）
                APP_STATE.investmentLogs.forEach((log, index) => {
                    log.week = index + 1;
                });
                
                APP_STATE.currentWeek = APP_STATE.investmentLogs.length;
                document.getElementById('currentWeek').textContent = APP_STATE.currentWeek;
                document.getElementById('remainingWeeks').textContent = `${CONFIG.INVESTMENT_PERIOD_WEEKS + 2 - APP_STATE.currentWeek} 周`;
                
                // 重新渲染
                renderInvestmentLog();
                renderPeriodTable();
                saveToLocal();
                
                showToast(`🗑️ 第${week}周记录已删除`, 'warning');
            }
        });
    });
}

/**
 * 渲染定投记录表格
 */
function renderInvestmentLog() {
    const tbody = document.getElementById('investmentLogBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    let totalInvested = 0;
    
    APP_STATE.investmentLogs.forEach(log => {
        totalInvested += log.total;
        
        // 生成单元格内容
        const btcContent = log.btc.price > 0 ? `${log.btc.price.toFixed(2)}/${log.btc.amount.toFixed(4)}` : "-/-";
        const ethContent = log.eth.price > 0 ? `${log.eth.price.toFixed(2)}/${log.eth.amount.toFixed(4)}` : "-/-";
        const clrcContent = log.clrc.price > 0 ? `${log.clrc.price.toFixed(2)}/${log.clrc.amount.toFixed(4)}` : "-/-";
        const solContent = log.sol.price > 0 ? `${log.sol.price.toFixed(2)}/${log.sol.amount.toFixed(4)}` : "-/-";
        const uniContent = log.uni.price > 0 ? `${log.uni.price.toFixed(2)}/${log.uni.amount.toFixed(4)}` : "-/-";
        
        // 如果是编辑状态，显示输入框
        if (APP_STATE.editingWeek === log.week) {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${log.week}</td>
                <td>
                    <input type="number" step="0.0001" class="edit-input" id="edit-btc-price-${log.week}" value="${log.btc.price || ''}" placeholder="价格"> / 
                    <input type="number" step="0.01" class="edit-input" id="edit-btc-amount-${log.week}" value="${log.btc.amount || ''}" placeholder="数量">
                </td>
                <td>
                    <input type="number" step="0.0001" class="edit-input" id="edit-eth-price-${log.week}" value="${log.eth.price || ''}" placeholder="价格"> / 
                    <input type="number" step="0.01" class="edit-input" id="edit-eth-amount-${log.week}" value="${log.eth.amount || ''}" placeholder="数量">
                </td>
                <td>
                    <input type="number" step="0.0001" class="edit-input" id="edit-clrc-price-${log.week}" value="${log.clrc.price || ''}" placeholder="价格"> / 
                    <input type="number" step="0.01" class="edit-input" id="edit-clrc-amount-${log.week}" value="${log.clrc.amount || ''}" placeholder="数量">
                </td>
                <td>
                    <input type="number" step="0.0001" class="edit-input" id="edit-sol-price-${log.week}" value="${log.sol.price || ''}" placeholder="价格"> / 
                    <input type="number" step="0.01" class="edit-input" id="edit-sol-amount-${log.week}" value="${log.sol.amount || ''}" placeholder="数量">
                </td>
                <td>
                    <input type="number" step="0.0001" class="edit-input" id="edit-uni-price-${log.week}" value="${log.uni.price || ''}" placeholder="价格"> / 
                    <input type="number" step="0.01" class="edit-input" id="edit-uni-amount-${log.week}" value="${log.uni.amount || ''}" placeholder="数量">
                </td>
                <td>${formatCurrency(log.total)}</td>
                <td>
                    <button class="save-btn" data-week="${log.week}">💾 保存</button>
                    <button class="cancel-btn" data-week="${log.week}">❌ 取消</button>
                </td>
            `;
            tbody.appendChild(tr);
        } else {
            // 正常显示状态
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${log.week}</td>
                <td>${btcContent}</td>
                <td>${ethContent}</td>
                <td>${clrcContent}</td>
                <td>${solContent}</td>
                <td>${uniContent}</td>
                <td>${formatCurrency(log.total)}</td>
                <td>
                    <button class="edit-btn" data-week="${log.week}">✏️ 编辑</button>
                    ${log.week > 1 ? `<button class="delete-btn" data-week="${log.week}">🗑️ 删除</button>` : ''}
                </td>
            `;
            tbody.appendChild(tr);
        }
    });
    
    // 更新累计金额
    document.getElementById('totalInvested').textContent = formatCurrency(totalInvested);
    
    // 绑定编辑相关事件
    bindEditEvents();
    
    // 计算平均成本
    calculateAvgCost();
}