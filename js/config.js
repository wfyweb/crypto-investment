// 全局配置常量
const CONFIG = {
    // 核心配置
    TOTAL_BUDGET: 130000,          // 总仓位金额（唯一需要配置的核心参数）
    INVESTMENT_PERIOD_WEEKS: 26,   // 定投总周数
    INVESTMENT_PERIOD_MONTHS: 6.5, // 定投总月数（对应26周，每月按4周计算）
    DINGTOU_RATIO: 0.55,           // 定投资金占比 (55%)
    RESERVE_RATIO: 0.45,           // 抄底备用金占比 (45%)
    
    // 币种配置
    COINS: [
        { 
            name: "BTC", 
            symbol: "BTC", 
            firstMulti: 0.85,      // 第一档抄底触发比例
            secondMulti: 0.70,     // 第二档抄底触发比例
            thirdMulti: 0.50,      // 第三档抄底触发比例
            ratio: 40,             // 仓位占比(%)
            position: "核心底仓，抗波动基石" 
        },
        { 
            name: "CLRC", 
            symbol: "CLRC", 
            firstMulti: 0.85, 
            secondMulti: 0.70, 
            thirdMulti: 0.50, 
            ratio: 20, 
            position: "重点配置，主力收益标的" 
        },
        { 
            name: "ETH", 
            symbol: "ETH", 
            firstMulti: 0.85, 
            secondMulti: 0.70, 
            thirdMulti: 0.50, 
            ratio: 20, 
            position: "生态核心，长期增长潜力" 
        },
        { 
            name: "SOL", 
            symbol: "Solana", 
            firstMulti: 0.80, 
            secondMulti: 0.60, 
            thirdMulti: 0.40, 
            ratio: 10, 
            position: "高弹性公链，博取高回报" 
        },
        { 
            name: "UNI", 
            symbol: "UNI", 
            firstMulti: 0.80, 
            secondMulti: 0.60, 
            thirdMulti: 0.40, 
            ratio: 10, 
            position: "行业协议，捕获DeFi红利" 
        }
    ],
    // 抄底资金分档比例
    TIER_RATIOS: [0.2, 0.3, 0.5],
    // 汇率（1 U = 7 CNY）
    EXCHANGE_RATE: 7,
    // 货币单位符号
    CURRENCY_SYMBOLS: {
        CNY: 'CNY',
        U: 'U'
    },
    // 默认配置
    DEFAULT_CURRENCY: 'U',
    DEFAULT_PERIOD: 'week'
    // 注意：每周定投金额不再硬编码，而是动态计算：
    // 定投池 = 总预算 × 定投比例(55%) = 130000 × 0.55 = 71500 CNY
    // 每周定投 = 定投池 / 定投周数(24) = 71500 / 24 ≈ 2979.17 CNY
    // 各币种每周投入 = 每周定投 × 仓位占比
};

// 全局状态管理
const APP_STATE = {
    currentCurrency: CONFIG.DEFAULT_CURRENCY,
    currentPeriod: CONFIG.DEFAULT_PERIOD,
    editingWeek: null,
    // 数据存储
    basisPrices: {
        BTC: null,
        CLRC: null,
        ETH: null,
        Solana: null,
        UNI: null
    },
    investmentLogs: [{
        week: 1,
        btc: { price: 0, amount: 0 },
        eth: { price: 0, amount: 0 },
        clrc: { price: 0, amount: 0 },
        sol: { price: 0, amount: 0 },
        uni: { price: 0, amount: 0 },
        total: 0
    }],
    currentWeek: 1,
    // 提醒相关
    reminder: {
        dingTouReminderTimer: null,
        chaoDiReminderCheckTimer: null,
        settings: {
            dingTouEnabled: false,
            dingTouTime: '',
            chaoDiEnabled: false,
            notifiedPrices: {}
        }
    }
};
