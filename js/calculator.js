// Calculator Module - Voyage Cost & Profit Calculation Engine
const Calculator = {
    // Haversine formula to calculate distance between two ports
    haversineDistance(lat1, lon1, lat2, lon2) {
        const R = 3440.065; // Earth's radius in nautical miles
        const dLat = this.toRad(lat2 - lat1);
        const dLon = this.toRad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    },
    
    toRad(deg) {
        return deg * (Math.PI / 180);
    },
    
    // Get port coordinates (simplified - in production, use actual port database)
    getPortCoords(portName) {
        const ports = {
            'shanghai': { lat: 31.2304, lon: 121.4737 },
            'singapore': { lat: 1.3521, lon: 103.8198 },
            'hongkong': { lat: 22.3193, lon: 114.1694 },
            'ningbo': { lat: 29.8683, lon: 121.5440 },
            'qingdao': { lat: 36.0671, lon: 120.3826 },
            'yantian': { lat: 22.5619, lon: 114.2355 },
            'busan': { lat: 35.1796, lon: 129.0756 },
            'kaohsiung': { lat: 22.6273, lon: 120.3014 },
            ' Rotterdam': { lat: 51.9244, lon: 4.4777 },
            'antwerp': { lat: 51.2194, lon: 4.4025 },
            'hamburg': { lat: 53.5511, lon: 9.9937 },
            'losangeles': { lat: 33.7405, lon: -118.2720 },
            'longbeach': { lat: 33.7701, lon: -118.1937 },
            'newyork': { lat: 40.7128, lon: -74.0060 },
            'savannah': { lat: 32.0809, lon: -81.0912 },
            'miami': { lat: 25.7617, lon: -80.1918 },
            'jebelali': { lat: 25.0147, lon: 55.0606 },
            'colombo': { lat: 6.9271, lon: 79.8612 },
            'chennai': { lat: 13.0827, lon: 80.2707 },
            'nhavasheva': { lat: 18.9489, lon: 72.9479 },
            'portklang': { lat: 2.9991, lon: 101.3864 },
            'tanjungpelepas': { lat: 1.3621, lon: 103.5489 }
        };
        
        const normalized = portName.toLowerCase().trim();
        return ports[normalized] || { lat: 0, lon: 0 };
    },
    
    // Calculate distance between consecutive ports
    calculatePortDistances(ports) {
        const distances = [];
        for (let i = 0; i < ports.length - 1; i++) {
            const from = this.getPortCoords(ports[i].name);
            const to = this.getPortCoords(ports[i + 1].name);
            
            let distance;
            if (from.lat === 0 && from.lon === 0) {
                // Use manual distance if port not found
                distance = ports[i].distance || 1000;
            } else {
                distance = this.haversineDistance(from.lat, from.lon, to.lat, to.lon);
            }
            distances.push(distance);
        }
        return distances;
    },
    
    // Main calculation function
    calculate(data) {
        // Validate required data
        if (!data.ports || data.ports.length < 2) {
            throw new Error('At least 2 ports are required');
        }
        
        // 1. Calculate distances
        const portDistances = this.calculatePortDistances(data.ports);
        const totalDistance = portDistances.reduce((a, b) => a + b, 0);
        
        // 2. Calculate voyage time
        const sailingDays = totalDistance / data.defaultSpeed;
        const portDays = data.ports.reduce((sum, port) => sum + (port.stayDays || data.defaultPortStay), 0);
        const totalDays = sailingDays + portDays;
        
        // 3. Calculate costs
        const hireCost = (data.hire || 0) * totalDays;
        
        // Bunker cost calculation
        const bunkerPrice = data.bunkerPrices.lsfo || 500;
        const bunkerCost = (data.bunkerConsumption || 30) * sailingDays * bunkerPrice;
        
        // Port charges (simplified estimation)
        const portCharges = data.ports.length * 15000;
        
        const totalCost = hireCost + bunkerCost + portCharges;
        
        // 4. Calculate revenue
        const headhaulRevenue = (data.revenue.headhaul.rate || 0) * (data.teu || 1000) * (data.revenue.headhaul.utilization || 80) / 100;
        const backhaulRevenue = (data.revenue.backhaul.rate || 0) * (data.teu || 1000) * (data.revenue.backhaul.utilization || 50) / 100;
        const totalRevenue = headhaulRevenue + backhaulRevenue;
        
        // 5. Calculate profit
        const netProfit = totalRevenue - totalCost;
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
        
        // 6. Sensitivity analysis
        const sensitivity = this.calculateSensitivity(data, totalRevenue, totalDays, portCharges);
        
        return {
            distance: { total: totalDistance, segments: portDistances },
            time: {
                sailingDays: sailingDays,
                portDays: portDays,
                totalDays: totalDays
            },
            cost: {
                hire: hireCost,
                bunker: bunkerCost,
                port: portCharges,
                total: totalCost
            },
            revenue: {
                headhaul: headhaulRevenue,
                backhaul: backhaulRevenue,
                total: totalRevenue
            },
            profit: {
                net: netProfit,
                margin: profitMargin
            },
            sensitivity: sensitivity
        };
    },
    
    // Calculate sensitivity analysis
    calculateSensitivity(data, baseRevenue, totalDays, portCharges) {
        const results = [];
        const minPrice = data.sensitivity.minPrice || 400;
        const maxPrice = data.sensitivity.maxPrice || 700;
        const steps = data.sensitivity.steps || 10;
        
        const stepSize = (maxPrice - minPrice) / (steps - 1);
        
        for (let i = 0; i < steps; i++) {
            const lsfoPrice = minPrice + (i * stepSize);
            const bunkerCost = (data.bunkerConsumption || 30) * (data.distance?.sailingDays || 10) * lsfoPrice;
            const totalCost = (data.hire || 25000) * totalDays + bunkerCost + portCharges;
            const profit = baseRevenue - totalCost;
            
            results.push({
                price: lsfoPrice,
                profit: profit
            });
        }
        
        return results;
    },
    
    // Calculate breakeven
    calculateBreakeven(data, totalDays, portCharges) {
        const totalRevenue = (data.revenue.headhaul.rate * data.teu * data.revenue.headhaul.utilization / 100) +
                           (data.revenue.backhaul.rate * data.teu * data.revenue.backhaul.utilization / 100);
        
        const fixedCost = (data.hire * totalDays) + portCharges;
        const variableCostPerBunker = (data.bunkerConsumption * (data.distance?.sailingDays || 10));
        
        // revenue - (fixedCost + variableCostPerBunker * price) = 0
        // price = (revenue - fixedCost) / variableCostPerBunker
        const breakevenPrice = (totalRevenue - fixedCost) / variableCostPerBunker;
        
        return breakevenPrice;
    }
};
