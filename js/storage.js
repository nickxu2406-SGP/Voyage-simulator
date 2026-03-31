// Storage Module - Local Storage & Version Management
const Storage = {
    // Get default data structure
    getDefaultData() {
        return {
            vessel: '',
            hire: 25000,
            teu: 1800,
            speed: 18,
            bunkerConsumption: 35,
            mgoAvailable: false,
            ports: [
                { name: 'Shanghai', stayDays: 1, distance: 0 },
                { name: 'Singapore', stayDays: 1, distance: 2350 }
            ],
            defaultSpeed: 18,
            defaultPortStay: 1,
            bunkerPrices: {
                hsfo: 400,
                lsfo: 500,
                mgo: 900
            },
            revenue: {
                headhaul: { rate: 1200, utilization: 85 },
                backhaul: { rate: 400, utilization: 60 }
            },
            sensitivity: {
                minPrice: 400,
                maxPrice: 700,
                steps: 10
            }
        };
    },
    
    // Save to localStorage
    save(key, data) {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Save failed:', e);
            return false;
        }
    },
    
    // Load from localStorage
    load(key) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error('Load failed:', e);
            return null;
        }
    },
    
    // Version management
    getVersions() {
        return this.load('voyage_versions') || [];
    },
    
    saveVersion(name, data) {
        const versions = this.getVersions();
        const version = {
            name: name || `Version ${versions.length + 1}`,
            date: new Date().toLocaleString(),
            data: JSON.parse(JSON.stringify(data))
        };
        versions.push(version);
        this.save('voyage_versions', versions);
        return versions;
    },
    
    loadVersion(index) {
        const versions = this.getVersions();
        return versions[index] || null;
    },
    
    deleteVersion(index) {
        const versions = this.getVersions();
        versions.splice(index, 1);
        this.save('voyage_versions', versions);
        return versions;
    },
    
    // Export data as JSON
    exportJSON(data) {
        return JSON.stringify(data, null, 2);
    },
    
    // Import data from JSON
    importJSON(jsonString) {
        try {
            return JSON.parse(jsonString);
        } catch (e) {
            console.error('Import JSON failed:', e);
            return null;
        }
    }
};
