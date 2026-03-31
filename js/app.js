// Main Application
const { createApp, ref, computed, watch, nextTick } = Vue;

const app = createApp({
    setup() {
        // State
        const language = ref('zh');
        const activeModule = ref(0);
        const data = ref(Storage.getDefaultData());
        const results = ref(null);
        const versions = ref(Storage.getVersions());
        const showVersionModal = ref(false);
        const showCompareModal = ref(false);
        const compareData = ref({ current: null, selected: null });
        const fileInput = ref(null);
        
        // Modules list
        const modules = computed(() => [
            { name: language.value === 'zh' ? '船舶信息' : 'Vessel' },
            { name: language.value === 'zh' ? '港口挂靠' : 'Port Rotation' },
            { name: language.value === 'zh' ? '全局设置' : 'Default Settings' },
            { name: language.value === 'zh' ? '燃油价格' : 'Bunker Prices' },
            { name: language.value === 'zh' ? '收入参数' : 'Revenue' },
            { name: language.value === 'zh' ? '敏感性分析' : 'Sensitivity' }
        ]);
        
        // Sample vessels
        const vessels = ref([
            { name: 'CUL CHAMPION', hire: 28000, teu: 1800, speed: 18 },
            { name: 'CUL GLORY', hire: 32000, teu: 2100, speed: 19 },
            { name: 'CUL HONOR', hire: 25000, teu: 1700, speed: 17 },
            { name: 'CUL SPIRIT', hire: 35000, teu: 2400, speed: 20 },
            { name: 'CUL FORTUNE', hire: 22000, teu: 1500, speed: 16 }
        ]);
        
        // Translation function
        const t = (key) => {
            return i18n[language.value][key] || key;
        };
        
        // Toggle language
        const toggleLanguage = () => {
            language.value = language.value === 'zh' ? 'en' : 'zh';
        };
        
        // Port management
        const addPort = () => {
            data.value.ports.push({ name: '', stayDays: data.value.defaultPortStay, distance: 0 });
        };
        
        const removePort = (index) => {
            if (data.value.ports.length > 2) {
                data.value.ports.splice(index, 1);
            }
        };
        
        // Calculate total distance
        const calculateTotalDistance = () => {
            if (!data.value.ports || data.value.ports.length < 2) return 0;
            let total = 0;
            for (let i = 0; i < data.value.ports.length - 1; i++) {
                const from = Calculator.getPortCoords(data.value.ports[i].name);
                const to = Calculator.getPortCoords(data.value.ports[i + 1].name);
                if (from.lat === 0 && from.lon === 0) {
                    total += data.value.ports[i].distance || 1000;
                } else {
                    total += Calculator.haversineDistance(from.lat, from.lon, to.lat, to.lon);
                }
            }
            return total;
        };
        
        // Format number
        const formatNumber = (num) => {
            if (num === undefined || num === null) return '0';
            return num.toLocaleString('en-US', { maximumFractionDigits: 0 });
        };
        
        // Run simulation
        const runSimulation = () => {
            try {
                // Add distance info to ports
                data.value.distance = { sailingDays: calculateTotalDistance() / data.value.defaultSpeed };
                results.value = Calculator.calculate(data.value);
                
                // Draw charts
                nextTick(() => {
                    drawCostChart();
                    drawSensitivityChart();
                });
            } catch (error) {
                alert(error.message);
            }
        };
        
        // Draw cost chart
        let costChartInstance = null;
        const drawCostChart = () => {
            if (!results.value) return;
            
            const ctx = document.getElementById('costChart');
            if (!ctx) return;
            
            if (costChartInstance) {
                costChartInstance.destroy();
            }
            
            const costData = results.value.cost;
            costChartInstance = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: [t('hireCost'), t('bunkerCost'), t('portCharges')],
                    datasets: [{
                        data: [costData.hire, costData.bunker, costData.port],
                        backgroundColor: ['#3b82f6', '#f97316', '#8b5cf6']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { boxWidth: 12, font: { size: 10 } }
                        }
                    }
                }
            });
        };
        
        // Draw sensitivity chart
        let sensitivityChartInstance = null;
        const drawSensitivityChart = () => {
            if (!results.value || results.value.sensitivity.length === 0) return;
            
            const ctx = document.getElementById('sensitivityChart');
            if (!ctx) return;
            
            if (sensitivityChartInstance) {
                sensitivityChartInstance.destroy();
            }
            
            const sensData = results.value.sensitivity;
            sensitivityChartInstance = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: sensData.map(s => s.price.toFixed(0)),
                    datasets: [{
                        label: t('netProfit'),
                        data: sensData.map(s => s.profit),
                        borderColor: '#22c55e',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        fill: true,
                        tension: 0.3
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { display: false }
                    },
                    scales: {
                        x: {
                            title: { display: true, text: 'LSFO ($/MT)', font: { size: 10 } },
                            ticks: { font: { size: 9 } }
                        },
                        y: {
                            title: { display: true, text: t('netProfit') + ' ($)', font: { size: 10 } },
                            ticks: { font: { size: 9 } }
                        }
                    }
                }
            });
        };
        
        // Version management
        const saveVersion = () => {
            const name = prompt(t('versionSaved'), `Version ${versions.value.length + 1}`);
            if (name) {
                versions.value = Storage.saveVersion(name, data.value);
                alert(t('versionSaved'));
            }
        };
        
        const loadVersion = (index) => {
            const version = Storage.loadVersion(index);
            if (version) {
                data.value = version.data;
                showVersionModal.value = false;
                alert(t('versionLoaded'));
            }
        };
        
        const deleteVersion = (index) => {
            if (confirm('Delete this version?')) {
                versions.value = Storage.deleteVersion(index);
                alert(t('versionDeleted'));
            }
        };
        
        const compareVersion = (index) => {
            const selectedVer = Storage.loadVersion(index);
            if (selectedVer && results.value) {
                compareData.value = {
                    current: { name: 'Current', data: data.value, results: results.value },
                    selected: { name: selectedVer.name, data: selectedVer.data, results: null }
                };
                
                // Calculate selected version results
                try {
                    compareData.value.selected.results = Calculator.calculate(selectedVer.data);
                } catch (e) {
                    console.error(e);
                }
                
                showCompareModal.value = true;
            }
        };
        
        // Compare table rows
        const compareRows = computed(() => {
            if (!compareData.value.current?.results || !compareData.value.selected?.results) return [];
            
            const curr = compareData.value.current.results;
            const sel = compareData.value.selected.results;
            
            return [
                { label: t('totalRevenue'), current: '$' + formatNumber(curr.revenue.total), selected: '$' + formatNumber(sel.revenue.total), diff: sel.revenue.total - curr.revenue.total },
                { label: t('totalCost'), current: '$' + formatNumber(curr.cost.total), selected: '$' + formatNumber(sel.cost.total), diff: sel.cost.total - curr.cost.total },
                { label: t('netProfit'), current: '$' + formatNumber(curr.profit.net), selected: '$' + formatNumber(sel.profit.net), diff: sel.profit.net - curr.profit.net },
                { label: t('profitMargin') + ' (%)', current: curr.profit.margin.toFixed(1) + '%', selected: sel.profit.margin.toFixed(1) + '%', diff: sel.profit.margin - curr.profit.margin },
                { label: t('voyageDays'), current: curr.time.totalDays.toFixed(1), selected: sel.time.totalDays.toFixed(1), diff: sel.time.totalDays - curr.time.totalDays },
                { label: t('totalDistance') + ' (nm)', current: curr.distance.total.toFixed(0), selected: sel.distance.total.toFixed(0), diff: sel.distance.total - curr.distance.total }
            ];
        });
        
        // Excel import/export
        const importExcel = () => {
            fileInput.value?.click();
        };
        
        const handleFileImport = async (event) => {
            const file = event.target.files[0];
            if (file) {
                try {
                    const importedData = await Exporter.importExcel(file);
                    data.value = importedData;
                    alert(t('importSuccess'));
                } catch (error) {
                    alert('Import failed: ' + error.message);
                }
            }
            event.target.value = '';
        };
        
        const downloadTemplate = () => {
            Exporter.generateTemplate();
        };
        
        const exportExcel = () => {
            if (!results.value) {
                alert(t('validationError'));
                return;
            }
            Exporter.exportExcel(data.value, results.value);
        };
        
        const exportPDF = async () => {
            if (!results.value) {
                alert(t('validationError'));
                return;
            }
            await Exporter.exportPDF(data.value, results.value);
        };
        
        // Watch for vessel selection
        watch(() => data.value.vessel, (newVessel) => {
            const vessel = vessels.value.find(v => v.name === newVessel);
            if (vessel) {
                if (!data.value.hire) data.value.hire = vessel.hire;
                if (!data.value.teu) data.value.teu = vessel.teu;
                if (!data.value.speed) data.value.speed = vessel.speed;
            }
        });
        
        return {
            language,
            activeModule,
            data,
            results,
            versions,
            showVersionModal,
            showCompareModal,
            compareData,
            compareRows,
            fileInput,
            modules,
            vessels,
            t,
            toggleLanguage,
            addPort,
            removePort,
            calculateTotalDistance,
            formatNumber,
            runSimulation,
            saveVersion,
            loadVersion,
            deleteVersion,
            compareVersion,
            importExcel,
            handleFileImport,
            downloadTemplate,
            exportExcel,
            exportPDF
        };
    }
});

app.mount('#app');
