import * as XLSX from 'xlsx';

/**
 * Parses an Excel file containing health data.
 * Expected columns: Date, Blood Pressure, Blood Sugar, Heart Rate, Weight
 */
export const parseExcel = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];
                const jsonData = XLSX.utils.sheet_to_json(sheet);
                resolve(processData(jsonData));
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
    });
};

/**
 * Normalizes and analyzes the raw JSON data.
 */
const processData = (rawData) => {
    return rawData.map(row => {
        // Normalize keys (handle case variations/spaces)
        const getVal = (keys) => {
            for (let k of keys) {
                const found = Object.keys(row).find(key => key.toLowerCase().includes(k.toLowerCase()));
                if (found) return row[found];
            }
            return null;
        };

        const dateStr = getVal(['Date', 'Time']);
        const bp = getVal(['Blood Pressure', 'BP']); // Expected format "120/80"
        const sugar = getVal(['Blood Sugar', 'Sugar', 'Glucose']);
        const heartRate = getVal(['Heart Rate', 'Pulse', 'HR']);
        const weight = getVal(['Weight']);

        let sys = null, dia = null;
        if (typeof bp === 'string' && bp.includes('/')) {
            [sys, dia] = bp.split('/').map(Number);
        }

        return {
            date: dateStr ? new Date(dateStr).toLocaleDateString() : 'Unknown', // Simple formatting
            rawDate: dateStr, // Keep for sorting
            bp: bp,
            systolic: sys,
            diastolic: dia,
            sugar: Number(sugar) || null,
            heartRate: Number(heartRate) || null,
            weight: Number(weight) || null
        };
    }).filter(r => r.date !== 'Unknown'); // Filter bad rows
};

/**
 * Analyzes trends to determine status (Good, Warning, Bad) and Verification (Medication Adherence).
 * Logic: 
 * - Compare Last Entry vs 7-Day Average (or previous entry if < 7 days data).
 * - Improvement = Good.
 * - Same/Worse = Warning.
 */
export const analyzeTrends = (data) => {
    if (!data || data.length < 2) return null;

    // Sort by date ascending
    const sorted = [...data].sort((a, b) => new Date(a.rawDate) - new Date(b.rawDate));
    const latest = sorted[sorted.length - 1];
    const previous = sorted.length > 1 ? sorted[sorted.length - 2] : null;

    // Helper to get Status
    const getStatus = (current, prev, type) => {
        if (current === null || prev === null) return 'unknown';

        // Thresholds
        const limits = {
            bp_sys: { high: 140, low: 90 }, // Systolic
            sugar: { high: 140, low: 70 },
            hr: { high: 100, low: 60 }
        };

        // 1. Check absolute value status (Red/Green)
        let absoluteStatus = 'good';
        if (type === 'bp_sys') {
            if (current > limits.bp_sys.high) absoluteStatus = 'bad';
            else if (current < limits.bp_sys.low) absoluteStatus = 'warning';
        } else if (type === 'sugar') {
            if (current > limits.sugar.high) absoluteStatus = 'bad';
            else if (current < limits.sugar.low) absoluteStatus = 'warning';
        }

        // 2. Check Trend (Verify Medication)
        // If current is better than previous -> "Medication Taken" (Success)
        // Better means: Lower (if high), Higher (if low - rare for these metrics usually we want lower)
        let trend = 'stable';
        const diff = prev - current; // Positive diff = Decrease (Good for BP/Sugar)

        if (diff > 2) trend = 'improved'; // Dropped by >2 units
        else if (diff < -2) trend = 'worsened'; // Increased by >2 units

        return { value: current, status: absoluteStatus, trend };
    };

    return {
        bp: getStatus(latest.systolic, previous ? previous.systolic : null, 'bp_sys'),
        sugar: getStatus(latest.sugar, previous ? previous.sugar : null, 'sugar'),
        heartRate: getStatus(latest.heartRate, previous ? previous.heartRate : null, 'hr'),
        data: sorted // Return sorted data for charts
    };
};

/**
 * Returns a demo dataset for visualization
 */
export const getDemoData = () => {
    const today = new Date();
    const data = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);

        // Simulate "Improvement" trend (Medication working)
        // BP dropping from 145 -> 120
        // Sugar dropping from 160 -> 100
        const progress = (6 - i) / 6; // 0 to 1

        data.push({
            Date: d.toISOString(),
            'Blood Pressure': `${Math.floor(145 - (25 * progress))}/${Math.floor(95 - (15 * progress))}`,
            'Blood Sugar': Math.floor(160 - (60 * progress)),
            'Heart Rate': Math.floor(85 - (5 * Math.random())),
            'Weight': 75
        });
    }
    return processData(data);
};
