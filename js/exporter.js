// Exporter Module - Excel & PDF Export
const Exporter = {
    // Export to Excel
    exportExcel(data, results) {
        const wb = XLSX.utils.book_new();
        
        // Sheet 1: Input Data
        const inputData = [
            ['Input Parameters'],
            [''],
            ['Module', 'Field', 'Value'],
            ['Vessel', 'Name', data.vessel],
            ['Vessel', 'Hire ($/day)', data.hire],
            ['Vessel', 'TEU', data.teu],
            ['Vessel', 'Speed (kn)', data.speed],
            ['Vessel', 'Bunker Consumption (MT/day)', data.bunkerConsumption],
            ['Vessel', 'MGO Available', data.mgoAvailable ? 'Yes' : 'No'],
            [''],
            ['Port Rotation'],
            ['Port #', 'Port Name', 'Stay Days'],
            ...data.ports.map((p, i) => [i + 1, p.name, p.stayDays]),
            [''],
            ['Settings', 'Default Speed (kn)', data.defaultSpeed],
            ['Settings', 'Default Port Stay (days)', data.defaultPortStay],
            [''],
            ['Bunker Prices'],
            ['Type', 'Price ($/MT)'],
            ['HSFO', data.bunkerPrices.hsfo],
            ['LSFO', data.bunkerPrices.lsfo],
            ['MGO', data.bunkerPrices.mgo],
            [''],
            ['Revenue'],
            ['Stream', 'Rate ($/TEU)', 'Utilization (%)'],
            ['Headhaul', data.revenue.headhaul.rate, data.revenue.headhaul.utilization],
            ['Backhaul', data.revenue.backhaul.rate, data.revenue.backhaul.utilization],
            [''],
            ['Sensitivity'],
            ['Min LSFO ($/MT)', data.sensitivity.minPrice],
            ['Max LSFO ($/MT)', data.sensitivity.maxPrice],
            ['Steps', data.sensitivity.steps]
        ];
        
        const ws1 = XLSX.utils.aoa_to_sheet(inputData);
        XLSX.utils.book_append_sheet(wb, ws1, 'Input Data');
        
        // Sheet 2: Results
        if (results) {
            const resultsData = [
                ['Calculation Results'],
                [''],
                ['Metric', 'Value'],
                [''],
                ['Voyage Summary'],
                ['Total Distance (nm)', results.distance.total.toFixed(0)],
                ['Sailing Days', results.time.sailingDays.toFixed(1)],
                ['Port Days', results.time.portDays.toFixed(1)],
                ['Total Voyage Days', results.time.totalDays.toFixed(1)],
                [''],
                ['Cost Breakdown'],
                ['Hire Cost ($)', results.cost.hire.toFixed(2)],
                ['Bunker Cost ($)', results.cost.bunker.toFixed(2)],
                ['Port Charges ($)', results.cost.port.toFixed(2)],
                ['Total Cost ($)', results.cost.total.toFixed(2)],
                [''],
                ['Revenue'],
                ['Headhaul Revenue ($)', results.revenue.headhaul.toFixed(2)],
                ['Backhaul Revenue ($)', results.revenue.backhaul.toFixed(2)],
                ['Total Revenue ($)', results.revenue.total.toFixed(2)],
                [''],
                ['Profitability'],
                ['Net Profit ($)', results.profit.net.toFixed(2)],
                ['Profit Margin (%)', results.profit.margin.toFixed(2)],
                [''],
                ['Sensitivity Analysis'],
                ['LSFO Price ($/MT)', 'Profit ($)'],
                ...results.sensitivity.map(s => [s.price.toFixed(0), s.profit.toFixed(2)])
            ];
            
            const ws2 = XLSX.utils.aoa_to_sheet(resultsData);
            XLSX.utils.book_append_sheet(wb, ws2, 'Results');
        }
        
        // Download
        const filename = `voyage_simulation_${new Date().toISOString().slice(0, 10)}.xlsx`;
        XLSX.writeFile(wb, filename);
    },
    
    // Export to PDF
    async exportPDF(data, results) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const pageWidth = pdf.internal.pageSize.getWidth();
        let y = 20;
        
        // Title
        pdf.setFontSize(18);
        pdf.setTextColor(30, 58, 95);
        pdf.text('Voyage Cost & Profit Simulation Report', pageWidth / 2, y, { align: 'center' });
        y += 10;
        
        // Date
        pdf.setFontSize(10);
        pdf.setTextColor(100);
        pdf.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, y, { align: 'center' });
        y += 15;
        
        // Vessel Info
        pdf.setFontSize(14);
        pdf.setTextColor(30, 58, 95);
        pdf.text('Vessel Information', 20, y);
        y += 8;
        
        pdf.setFontSize(10);
        pdf.setTextColor(50);
        pdf.text(`Vessel: ${data.vessel || 'N/A'}`, 20, y);
        y += 5;
        pdf.text(`Hire: $${data.hire}/day | TEU: ${data.teu} | Speed: ${data.speed} kn`, 20, y);
        y += 10;
        
        // Port Rotation
        pdf.setFontSize(14);
        pdf.setTextColor(30, 58, 95);
        pdf.text('Port Rotation', 20, y);
        y += 8;
        
        pdf.setFontSize(10);
        pdf.setTextColor(50);
        data.ports.forEach((port, i) => {
            pdf.text(`${i + 1}. ${port.name} - ${port.stayDays} days`, 20, y);
            y += 5;
        });
        y += 5;
        
        // Results
        if (results) {
            pdf.setFontSize(14);
            pdf.setTextColor(30, 58, 95);
            pdf.text('Calculation Results', 20, y);
            y += 8;
            
            pdf.setFontSize(11);
            pdf.setTextColor(50);
            
            // Revenue
            pdf.setFontSize(12);
            pdf.setTextColor(30, 58, 95);
            pdf.text('Revenue', 20, y);
            y += 6;
            pdf.setFontSize(10);
            pdf.setTextColor(50);
            pdf.text(`Total Revenue: $${results.revenue.total.toLocaleString()}`, 25, y);
            y += 8;
            
            // Cost
            pdf.setFontSize(12);
            pdf.setTextColor(30, 58, 95);
            pdf.text('Cost Breakdown', 20, y);
            y += 6;
            pdf.setFontSize(10);
            pdf.setTextColor(50);
            pdf.text(`Hire Cost: $${results.cost.hire.toLocaleString()}`, 25, y);
            y += 5;
            pdf.text(`Bunker Cost: $${results.cost.bunker.toLocaleString()}`, 25, y);
            y += 5;
            pdf.text(`Port Charges: $${results.cost.port.toLocaleString()}`, 25, y);
            y += 5;
            pdf.text(`Total Cost: $${results.cost.total.toLocaleString()}`, 25, y);
            y += 8;
            
            // Profit
            const profitColor = results.profit.net >= 0 ? [34, 197, 94] : [239, 68, 68];
            pdf.setFontSize(12);
            pdf.setTextColor(...profitColor);
            pdf.text(`Net Profit: $${results.profit.net.toLocaleString()} (${results.profit.margin.toFixed(1)}%)`, 20, y);
            y += 10;
            
            // Summary
            pdf.setFontSize(12);
            pdf.setTextColor(30, 58, 95);
            pdf.text('Voyage Summary', 20, y);
            y += 6;
            pdf.setFontSize(10);
            pdf.setTextColor(50);
            pdf.text(`Total Distance: ${results.distance.total.toFixed(0)} nm`, 25, y);
            y += 5;
            pdf.text(`Total Voyage Days: ${results.time.totalDays.toFixed(1)} days`, 25, y);
            y += 5;
            pdf.text(`Sailing Days: ${results.time.sailingDays.toFixed(1)} | Port Days: ${results.time.portDays.toFixed(1)}`, 25, y);
        }
        
        // Footer
        pdf.setFontSize(8);
        pdf.setTextColor(150);
        pdf.text('CULines Internal Use', pageWidth / 2, 285, { align: 'center' });
        
        // Download
        const filename = `voyage_simulation_${new Date().toISOString().slice(0, 10)}.pdf`;
        pdf.save(filename);
    },
    
    // Generate import template
    generateTemplate() {
        const wb = XLSX.utils.book_new();
        
        const templateData = [
            ['Voyage Simulation Import Template'],
            [''],
            ['Please fill in the following sheets:'],
            [''],
            ['Sheet: Vessel'],
            ['Field', 'Value', 'Example'],
            ['Vessel Name', '', 'CUL CHAMPION'],
            ['Hire ($/day)', '', '25000'],
            ['TEU Capacity', '', '1800'],
            ['Speed (kn)', '', '18'],
            ['Bunker Consumption (MT/day)', '', '35'],
            ['MGO Available', '', 'Yes/No'],
            [''],
            ['Sheet: Ports'],
            ['Port #', 'Port Name', 'Stay Days'],
            ['1', 'Shanghai', '1'],
            ['2', 'Singapore', '1'],
            [''],
            ['Sheet: Settings'],
            ['Field', 'Value'],
            ['Default Speed (kn)', '18'],
            ['Default Port Stay (days)', '1'],
            [''],
            ['Sheet: Bunker'],
            ['Type', 'Price ($/MT)'],
            ['HSFO', '400'],
            ['LSFO', '500'],
            ['MGO', '900'],
            [''],
            ['Sheet: Revenue'],
            ['Stream', 'Rate ($/TEU)', 'Utilization (%)'],
            ['Headhaul', '1200', '85'],
            ['Backhaul', '400', '60'],
            [''],
            ['Sheet: Sensitivity'],
            ['Field', 'Value'],
            ['Min LSFO', '400'],
            ['Max LSFO', '700'],
            ['Steps', '10']
        ];
        
        const ws = XLSX.utils.aoa_to_sheet(templateData);
        XLSX.utils.book_append_sheet(wb, ws, 'Template');
        
        XLSX.writeFile(wb, 'voyage_import_template.xlsx');
    },
    
    // Import from Excel
    importExcel(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    // Parse sheets
                    const result = this.parseWorkbook(workbook);
                    resolve(result);
                } catch (err) {
                    reject(err);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    },
    
    parseWorkbook(wb) {
        const data = Storage.getDefaultData();
        
        // Parse Vessel sheet
        if (wb.Sheets['Vessel']) {
            const vesselData = XLSX.utils.sheet_to_json(wb.Sheets['Vessel'], { header: 1 });
            vesselData.forEach(row => {
                if (row[0] === 'Vessel Name') data.vessel = row[1];
                if (row[0] === 'Hire ($/day)') data.hire = parseFloat(row[1]) || 0;
                if (row[0] === 'TEU Capacity') data.teu = parseFloat(row[1]) || 0;
                if (row[0] === 'Speed (kn)') data.speed = parseFloat(row[1]) || 0;
                if (row[0] === 'Bunker Consumption (MT/day)') data.bunkerConsumption = parseFloat(row[1]) || 0;
                if (row[0] === 'MGO Available') data.mgoAvailable = row[1] === 'Yes';
            });
        }
        
        // Parse Ports sheet
        if (wb.Sheets['Ports']) {
            const portData = XLSX.utils.sheet_to_json(wb.Sheets['Ports'], { header: 1 });
            const ports = [];
            portData.forEach(row => {
                if (row[0] && row[1] && !isNaN(parseInt(row[0]))) {
                    ports.push({
                        name: row[1],
                        stayDays: parseFloat(row[2]) || 1,
                        distance: 0
                    });
                }
            });
            if (ports.length > 0) data.ports = ports;
        }
        
        // Parse Settings sheet
        if (wb.Sheets['Settings']) {
            const settingsData = XLSX.utils.sheet_to_json(wb.Sheets['Settings'], { header: 1 });
            settingsData.forEach(row => {
                if (row[0] === 'Default Speed (kn)') data.defaultSpeed = parseFloat(row[1]) || 18;
                if (row[0] === 'Default Port Stay (days)') data.defaultPortStay = parseFloat(row[1]) || 1;
            });
        }
        
        // Parse Bunker sheet
        if (wb.Sheets['Bunker']) {
            const bunkerData = XLSX.utils.sheet_to_json(wb.Sheets['Bunker'], { header: 1 });
            bunkerData.forEach(row => {
                if (row[0] === 'HSFO') data.bunkerPrices.hsfo = parseFloat(row[1]) || 0;
                if (row[0] === 'LSFO') data.bunkerPrices.lsfo = parseFloat(row[1]) || 0;
                if (row[0] === 'MGO') data.bunkerPrices.mgo = parseFloat(row[1]) || 0;
            });
        }
        
        // Parse Revenue sheet
        if (wb.Sheets['Revenue']) {
            const revenueData = XLSX.utils.sheet_to_json(wb.Sheets['Revenue'], { header: 1 });
            revenueData.forEach(row => {
                if (row[0] === 'Headhaul') {
                    data.revenue.headhaul.rate = parseFloat(row[1]) || 0;
                    data.revenue.headhaul.utilization = parseFloat(row[2]) || 0;
                }
                if (row[0] === 'Backhaul') {
                    data.revenue.backhaul.rate = parseFloat(row[1]) || 0;
                    data.revenue.backhaul.utilization = parseFloat(row[2]) || 0;
                }
            });
        }
        
        // Parse Sensitivity sheet
        if (wb.Sheets['Sensitivity']) {
            const sensData = XLSX.utils.sheet_to_json(wb.Sheets['Sensitivity'], { header: 1 });
            sensData.forEach(row => {
                if (row[0] === 'Min LSFO') data.sensitivity.minPrice = parseFloat(row[1]) || 400;
                if (row[0] === 'Max LSFO') data.sensitivity.maxPrice = parseFloat(row[1]) || 700;
                if (row[0] === 'Steps') data.sensitivity.steps = parseInt(row[1]) || 10;
            });
        }
        
        return data;
    }
};
