// Internationalization Module
const i18n = {
    zh: {
        appTitle: '航次成本与利润测算器',
        versions: '版本',
        importExcel: '导入Excel',
        downloadTemplate: '下载模板',
        
        // Modules
        'module01': '船舶信息',
        'module02': '港口挂靠',
        'module03': '全局设置',
        'module04': '燃油价格',
        'module05': '收入参数',
        'module06': '敏感性分析',
        
        // Fields
        vessel: '船舶',
        selectVessel: '选择船舶',
        hire: '租金',
        teu: 'TEU容量',
        speed: '航速',
        bunkerConsumption: '油耗',
        mgoAvailable: 'MGO可用',
        
        portName: '港口名称',
        stayDays: '停留',
        days: '天',
        addPort: '添加港口',
        totalDistance: '总距离',
        
        defaultSpeed: '默认航速',
        portStayDays: '默认在港天数',
        
        headhaul: '重箱流向',
        backhaul: '回程流向',
        rate: '运价',
        utilization: '利用率',
        
        steps: '步长',
        
        // Dashboard
        dashboard: '测算结果',
        runSimulation: '运行测算',
        runPrompt: '请先设置参数后点击"运行测算"',
        totalRevenue: '总收入',
        totalCost: '总成本',
        netProfit: '净利润',
        profitMargin: '利润率',
        costBreakdown: '成本构成',
        voyageSummary: '航次概要',
        voyageDays: '航次天数',
        sailingDays: '航行天数',
        portDays: '在港天数',
        bunkerSensitivity: '燃油敏感性',
        exportExcel: '导出Excel',
        exportPDF: '导出PDF',
        
        // Version
        versionManager: '版本管理',
        saveCurrentVersion: '保存当前版本',
        load: '加载',
        compare: '对比',
        delete: '删除',
        versionCompare: '版本对比',
        metric: '指标',
        current: '当前',
        selected: '选中',
        difference: '差异',
        
        // Messages
        versionSaved: '版本已保存',
        versionLoaded: '版本已加载',
        versionDeleted: '版本已删除',
        importSuccess: '导入成功',
        exportSuccess: '导出成功',
        validationError: '请完善必填信息'
    },
    en: {
        appTitle: 'Voyage Cost & Profit Simulator',
        versions: 'Versions',
        importExcel: 'Import Excel',
        downloadTemplate: 'Download Template',
        
        // Modules
        'module01': 'Vessel',
        'module02': 'Port Rotation',
        'module03': 'Default Settings',
        'module04': 'Bunker Prices',
        'module05': 'Revenue',
        'module06': 'Sensitivity',
        
        // Fields
        vessel: 'Vessel',
        selectVessel: 'Select Vessel',
        hire: 'Hire',
        teu: 'TEU Capacity',
        speed: 'Speed',
        bunkerConsumption: 'Bunker Consumption',
        mgoAvailable: 'MGO Available',
        
        portName: 'Port Name',
        stayDays: 'Stay',
        days: 'days',
        addPort: 'Add Port',
        totalDistance: 'Total Distance',
        
        defaultSpeed: 'Default Speed',
        portStayDays: 'Default Port Stay',
        
        headhaul: 'Headhaul',
        backhaul: 'Backhaul',
        rate: 'Rate',
        utilization: 'Utilization',
        
        steps: 'Steps',
        
        // Dashboard
        dashboard: 'Results',
        runSimulation: 'Run Simulation',
        runPrompt: 'Set parameters and click "Run Simulation"',
        totalRevenue: 'Total Revenue',
        totalCost: 'Total Cost',
        netProfit: 'Net Profit',
        profitMargin: 'Profit Margin',
        costBreakdown: 'Cost Breakdown',
        voyageSummary: 'Voyage Summary',
        voyageDays: 'Voyage Days',
        sailingDays: 'Sailing Days',
        portDays: 'Port Days',
        bunkerSensitivity: 'Bunker Sensitivity',
        exportExcel: 'Export Excel',
        exportPDF: 'Export PDF',
        
        // Version
        versionManager: 'Version Manager',
        saveCurrentVersion: 'Save Current Version',
        load: 'Load',
        compare: 'Compare',
        delete: 'Delete',
        versionCompare: 'Version Compare',
        metric: 'Metric',
        current: 'Current',
        selected: 'Selected',
        difference: 'Difference',
        
        // Messages
        versionSaved: 'Version saved',
        versionLoaded: 'Version loaded',
        versionDeleted: 'Version deleted',
        importSuccess: 'Import successful',
        exportSuccess: 'Export successful',
        validationError: 'Please complete required fields'
    }
};

function createI18n() {
    return {
        t(key) {
            const lang = window.app?.language || 'zh';
            return i18n[lang][key] || key;
        }
    };
}
