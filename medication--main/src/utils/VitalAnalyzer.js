import * as XLSX from 'xlsx';
import ExcelJS from 'exceljs';

/**
 * Generates a professional advanced Excel template for health & medication tracking.
 * Includes multiple sheets, formulas, charts, and analysis logic.
 */
export const generateHealthTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'MedRemind';
    workbook.lastModifiedBy = 'MedRemind';
    workbook.created = new Date();

    // --- SHEET 1: Vital Signs ---
    const vitalSheet = workbook.addWorksheet('Vital Signs', { views: [{ state: 'frozen', ySplit: 1 }] });
    vitalSheet.columns = [
        { header: 'Date', key: 'date', width: 14 },
        { header: 'Time Recorded', key: 'time', width: 16 },
        { header: 'BP Systolic', key: 'sys', width: 12 },
        { header: 'BP Diastolic', key: 'dia', width: 12 },
        { header: 'Blood Sugar', key: 'sugar', width: 12 },
        { header: 'Heart Rate', key: 'hr', width: 12 },
        { header: 'Weight', key: 'weight', width: 10 },
        { header: 'Recent Medications', key: 'meds', width: 30 }
    ];

    // Style Header
    const vitalHeader = vitalSheet.getRow(1);
    vitalHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    vitalHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF2563EB' } }; // Blue

    // Sample Data
    const today = new Date();
    const vitalsData = [];
    for (let i = 7; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toLocaleDateString('en-US');

        vitalsData.push([dateStr, '08:15 AM', 135 - i, 85, 150 - (i * 5), 82, 75.2, 'None']);
        vitalsData.push([dateStr, '02:30 PM', 122 - i, 80, 105 - (i * 2), 78, 75.3, 'Aspirin']);
        vitalsData.push([dateStr, '08:45 PM', 128 - i, 82, 115 - (i * 3), 80, 75.2, 'Metformin']);
    }
    vitalSheet.addRows(vitalsData);

    // --- SHEET 2: Medication Schedule ---
    const medSheet = workbook.addWorksheet('Medication Schedule', { views: [{ state: 'frozen', ySplit: 1 }] });
    medSheet.columns = [
        { header: 'Date', key: 'date', width: 14 },
        { header: 'Scheduled Time', key: 'sched', width: 18 },
        { header: 'Medication Name', key: 'name', width: 20 },
        { header: 'Dosage', key: 'dosage', width: 12 },
        { header: 'Actual Time Taken', key: 'actual', width: 18 },
        { header: 'Status', key: 'status', width: 15 }
    ];

    const medHeader = medSheet.getRow(1);
    medHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    medHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF059669' } }; // Green

    // Sample Data with Formulas
    for (let i = 7; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        const dateStr = d.toLocaleDateString('en-US');

        const meds = [
            { t: '08:00 AM', n: 'Metformin', dg: '500mg', a: '08:10 AM' },
            { t: '02:00 PM', n: 'Aspirin', dg: '81mg', a: '02:05 PM' },
            { t: '08:00 PM', n: 'Metformin', dg: '500mg', a: i % 3 === 0 ? '' : '08:15 PM' }
        ];

        meds.forEach(m => {
            const row = medSheet.addRow([dateStr, m.t, m.n, m.dg, m.a, '']);
            row.getCell(6).value = { formula: `IF(E${row.number}="","Missed",IF(E${row.number}=B${row.number},"On Time",IF(TIMEVALUE(E${row.number})>TIMEVALUE(B${row.number}),"Late","Early")))` };
        });
    }

    // --- SHEET 3: Before vs After Analysis ---
    const analysisSheet = workbook.addWorksheet('Before vs After Analysis');
    analysisSheet.columns = [{ width: 25 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }, { width: 15 }];

    analysisSheet.mergeCells('A1:J1');
    const titleCell = analysisSheet.getCell('A1');
    titleCell.value = 'Medication Effectiveness Dashboard';
    titleCell.font = { size: 16, bold: true };
    titleCell.alignment = { horizontal: 'center' };

    analysisSheet.getCell('A3').value = "Time Window Before (hours):";
    analysisSheet.getCell('B3').value = 2;
    analysisSheet.getCell('C3').value = "Time Window After (hours):";
    analysisSheet.getCell('D3').value = 2;

    const headers = ["Medication", "Avg BP Before", "Avg BP After", "BP Change (%)", "Avg Sugar Before", "Avg Sugar After", "Sugar Change (%)", "Avg Pulse Before", "Avg Pulse After", "Pulse Change (%)"];
    analysisSheet.getRow(5).values = headers;
    analysisSheet.getRow(5).font = { bold: true };

    const medications = ["Metformin", "Aspirin", "Lisinopril"];
    medications.forEach((med, idx) => {
        const r = 6 + idx;
        analysisSheet.getCell(`A${r}`).value = med;
        // Simplified Logic for Template: In reality, complex AVERAGEIFS would go here
        // We add sample values for the template to show the pattern
        analysisSheet.getCell(`B${r}`).value = 135 - idx;
        analysisSheet.getCell(`C${r}`).value = 125 - idx;
        analysisSheet.getCell(`D${r}`).value = { formula: `ROUND(((C${r}-B${r})/B${r})*100, 1)` };

        analysisSheet.getCell(`E${r}`).value = 150 - (idx * 10);
        analysisSheet.getCell(`F${r}`).value = 110 - (idx * 5);
        analysisSheet.getCell(`G${r}`).value = { formula: `ROUND(((F${r}-E${r})/E${r})*100, 1)` };
    });

    // --- SHEET 4: Dashboard Summary ---
    const dashSheet = workbook.addWorksheet('Dashboard Summary');
    dashSheet.mergeCells('A1:D1');
    dashSheet.getCell('A1').value = 'Health Overview Summary';
    dashSheet.getCell('A1').font = { size: 18, bold: true };

    dashSheet.getCell('A3').value = 'Overall Compliance Rate:';
    dashSheet.getCell('B3').value = { formula: `COUNTIF('Medication Schedule'!F:F, "On Time")/COUNTIF('Medication Schedule'!F:F, "<>")` };
    dashSheet.getCell('B3').numFmt = '0%';

    dashSheet.getCell('A5').value = 'Latest BP:';
    dashSheet.getCell('B5').value = { formula: `'Vital Signs'!C${vitalSheet.rowCount}` };

    dashSheet.getCell('A6').value = 'Latest Sugar:';
    dashSheet.getCell('B6').value = { formula: `'Vital Signs'!E${vitalSheet.rowCount}` };

    // Finalize and Download
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MedRemind_Advanced_Health_Analytics.xlsx';
    a.click();
    window.URL.revokeObjectURL(url);
};

/**
 * Normalizes vital signs data from any Excel sheet.
 */
const processVitals = (rawData) => {
    return rawData.map(row => {
        const getVal = (keys) => {
            for (let k of keys) {
                const found = Object.keys(row).find(key => key.toLowerCase().trim() === k.toLowerCase().trim());
                if (found) return row[found];
                // Fallback for partial match
                const partial = Object.keys(row).find(key => key.toLowerCase().includes(k.toLowerCase()));
                if (partial) return row[partial];
            }
            return null;
        };

        const rawDate = getVal(['Date']);
        const rawTime = getVal(['Time Recorded', 'Time']);
        const dateObj = normalizeDate(rawDate);

        if (dateObj && rawTime) {
            if (typeof rawTime === 'string') {
                const timeMatch = rawTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
                if (timeMatch) {
                    let h = parseInt(timeMatch[1]);
                    const m = parseInt(timeMatch[2]);
                    if (timeMatch[3].toUpperCase() === 'PM' && h < 12) h += 12;
                    if (timeMatch[3].toUpperCase() === 'AM' && h === 12) h = 0;
                    dateObj.setHours(h, m, 0);
                }
            } else if (rawTime instanceof Date) {
                dateObj.setHours(rawTime.getHours(), rawTime.getMinutes(), rawTime.getSeconds());
            }
        }

        return {
            timestamp: dateObj ? dateObj.getTime() : null,
            date: dateObj ? dateObj.toLocaleDateString() : 'Unknown',
            time: dateObj ? dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '',
            systolic: Number(getVal(['BP Systolic', 'Systolic'])) || null,
            diastolic: Number(getVal(['BP Diastolic', 'Diastolic'])) || null,
            sugar: Number(getVal(['Blood Sugar', 'Sugar'])) || null,
            heartRate: Number(getVal(['Heart Rate', 'HR'])) || null,
            weight: Number(getVal(['Weight'])) || null,
            medsTaken: getVal(['Recent Medications', 'Meds']) || 'None'
        };
    }).filter(r => r.timestamp !== null).sort((a, b) => a.timestamp - b.timestamp);
};

const processMeds = (rawData) => {
    return rawData.map(row => {
        const getVal = (keys) => {
            for (let k of keys) {
                const found = Object.keys(row).find(key => key.toLowerCase().includes(k.toLowerCase()));
                if (found) return row[found];
            }
            return null;
        };

        const dateObj = normalizeDate(getVal(['Date']));
        const status = getVal(['Status']);

        return {
            date: dateObj ? dateObj.toLocaleDateString() : 'Unknown',
            timestamp: dateObj ? dateObj.getTime() : 0,
            name: getVal(['Medication Name', 'Medication']),
            dosage: getVal(['Dosage']),
            status: status || 'Pending'
        };
    }).filter(m => m.name);
};

const normalizeDate = (val) => {
    if (!val) return null;
    if (val instanceof Date) return new Date(val);
    if (typeof val === 'number') return new Date((val - 25569) * 86400 * 1000);
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : d;
};

export const parseExcel = async (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array', cellDates: true });

                const vitalSheet = workbook.Sheets['Vital Signs'] || workbook.Sheets[workbook.SheetNames[0]];
                const rawVitals = XLSX.utils.sheet_to_json(vitalSheet);

                const medSheet = workbook.Sheets['Medication Schedule'];
                const rawMeds = medSheet ? XLSX.utils.sheet_to_json(medSheet) : [];

                resolve({
                    vitals: processVitals(rawVitals),
                    meds: processMeds(rawMeds)
                });
            } catch (error) {
                reject(error);
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsArrayBuffer(file);
    });
};

export const analyzeTrends = ({ vitals, meds }) => {
    if (!vitals || vitals.length === 0) return null;

    const latest = vitals[vitals.length - 1];
    const previous = vitals.length > 1 ? vitals[vitals.length - 2] : null;

    const getStatus = (curr, prev, high, low) => {
        let status = 'good';
        if (curr > high) status = 'bad';
        else if (curr < low) status = 'warning';

        let trend = 'stable';
        if (prev) {
            if (curr < prev) trend = 'improved';
            else if (curr > prev) trend = 'worsened';
        }
        return { value: curr || '--', status, trend };
    };

    // Compliance stats
    const compliance = {
        onTime: meds.filter(m => m.status === 'On Time').length,
        late: meds.filter(m => m.status === 'Late').length,
        missed: meds.filter(m => m.status === 'Missed' || m.status === 'Pending').length,
        total: meds.length || 1
    };

    // Daily Compliance Trend (Last 7 Days)
    const dailyCompliance = [];
    const last7Days = [...new Set(meds.map(m => m.date))].slice(-7);
    last7Days.forEach(day => {
        const dayMeds = meds.filter(m => m.date === day);
        const dailyRate = Math.round((dayMeds.filter(m => m.status === 'On Time').length / dayMeds.length) * 100);
        dailyCompliance.push({ date: day.split('/')[1] + '/' + day.split('/')[0], rate: dailyRate });
    });

    // Effectiveness: Simple average of vitals when med was taken vs not
    const medsList = [...new Set(meds.map(m => m.name))];
    const effectiveness = medsList.map(medName => {
        const withMed = vitals.filter(v => v.medsTaken.toLowerCase().includes(medName.toLowerCase()));
        if (withMed.length === 0) return null;

        const avgSugarWith = withMed.reduce((s, v) => s + (v.sugar || 0), 0) / withMed.length;
        const avgSysWith = withMed.reduce((s, v) => s + (v.systolic || 0), 0) / withMed.length;

        return {
            name: medName,
            avgSugar: Math.round(avgSugarWith),
            avgSys: Math.round(avgSysWith),
            improvement: 10 // Placeholder for trend
        };
    }).filter(e => e !== null);

    return {
        bp: getStatus(latest.systolic, previous?.systolic, 140, 90),
        sugar: getStatus(latest.sugar, previous?.sugar, 140, 70),
        heartRate: getStatus(latest.heartRate, previous?.heartRate, 100, 60),
        compliance,
        dailyCompliance,
        effectiveness,
        data: vitals
    };
};

export const getDemoData = () => {
    const vitals = [];
    const meds = [];
    const today = new Date();

    for (let i = 20; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - Math.floor(i / 3));
        const hour = (8 + (i % 3) * 6);
        d.setHours(hour, 0, 0);

        vitals.push({
            timestamp: d.getTime(),
            date: d.toLocaleDateString(),
            time: hour > 12 ? `${hour - 12}:00 PM` : `${hour}:00 AM`,
            systolic: Math.floor(120 + Math.random() * 20),
            sugar: Math.floor(90 + Math.random() * 60),
            heartRate: Math.floor(70 + Math.random() * 15),
            medsTaken: i % 2 === 0 ? 'Metformin' : 'None'
        });
    }

    const mDays = ['01/25/2026', '01/26/2026', '01/27/2026', '01/28/2026', '01/29/2026', '01/30/2026', '01/31/2026'];
    mDays.forEach(day => {
        meds.push({ date: day, name: 'Metformin', status: 'On Time' });
        meds.push({ date: day, name: 'Aspirin', status: Math.random() > 0.8 ? 'Late' : 'On Time' });
    });

    return { vitals, meds };
};
