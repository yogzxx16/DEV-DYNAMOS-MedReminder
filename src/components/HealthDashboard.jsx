import React, { useState } from 'react';
import { Upload, LineChart, Activity, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import { parseExcel, analyzeTrends, getDemoData } from '../utils/VitalAnalyzer';
import { LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function HealthDashboard({ t, language }) {
    const [data, setData] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const processFile = async (rawFile) => {
        setLoading(true);
        setError(null);
        try {
            const parsedData = await parseExcel(rawFile);
            if (!parsedData || parsedData.length === 0) throw new Error("No valid data found in Excel.");

            const analyzed = analyzeTrends(parsedData);
            setData(parsedData);
            setAnalysis(analyzed);
        } catch (err) {
            setError("Failed to parse file. Please ensure it follows the correct format.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadDemo = () => {
        setLoading(true);
        setTimeout(() => {
            const parsedData = getDemoData();
            const analyzed = analyzeTrends(parsedData);
            setData(parsedData);
            setAnalysis(analyzed);
            setLoading(false);
        }, 800);
    };

    return (
        <div className="glass-panel" style={{ padding: '2rem', marginTop: '3rem' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
                <Activity size={32} color="var(--primary-color)" />
                <div>
                    <h2 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-primary)' }}>Health Analytics</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.rem' }}>
                        Upload your vital reports to verify if your medication is working.
                    </p>
                </div>
            </div>

            {/* Upload Section */}
            {!data && (
                <div style={{
                    border: '3px dashed var(--accent-color)',
                    borderRadius: '20px',
                    padding: '3rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    background: 'rgba(255, 255, 255, 0.5)'
                }}>
                    <Upload size={64} color="var(--accent-color)" style={{ marginBottom: '1rem' }} />
                    <h3 style={{ color: 'var(--text-primary)', marginBottom: '1rem' }}>Upload Excel File</h3>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                        Supports .xlsx or .xls files with Date, BP, Sugar, Heart Rate columns.
                    </p>

                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <label className="btn-primary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <input
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={(e) => e.target.files[0] && processFile(e.target.files[0])}
                                style={{ display: 'none' }}
                            />
                            <FileText size={20} />
                            Select File
                        </label>

                        <button
                            onClick={loadDemo}
                            style={{
                                background: 'white',
                                border: '2px solid var(--accent-color)',
                                color: 'var(--accent-color)',
                                padding: '0.8rem 1.5rem',
                                borderRadius: '16px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '1rem'
                            }}
                        >
                            Load Demo Data
                        </button>
                    </div>
                    {loading && <p style={{ marginTop: '1rem', color: 'var(--primary-color)' }}>Analyzing data...</p>}
                    {error && <p style={{ marginTop: '1rem', color: 'var(--danger-color)' }}>{error}</p>}
                </div>
            )}

            {/* Results View */}
            {analysis && (
                <div style={{ animation: 'fadeIn 0.5s ease-out' }}>

                    {/* Vitals Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginBottom: '3rem' }}>
                        <VitalCard
                            title="Blood Pressure"
                            value={analysis.data[analysis.data.length - 1].bp}
                            status={analysis.bp.status}
                            trend={analysis.bp.trend}
                            unit="mmHg"
                        />
                        <VitalCard
                            title="Blood Sugar"
                            value={analysis.data[analysis.data.length - 1].sugar}
                            status={analysis.sugar.status}
                            trend={analysis.sugar.trend}
                            unit="mg/dL"
                        />
                        <VitalCard
                            title="Heart Rate"
                            value={analysis.data[analysis.data.length - 1].heartRate}
                            status={analysis.heartRate.status}
                            trend={analysis.heartRate.trend}
                            unit="bpm"
                        />
                    </div>

                    {/* Charts */}
                    <div style={{ background: 'white', padding: '1.5rem', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
                        <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>7-Day Health Trend</h3>
                        <div style={{ height: '300px', width: '100%' }}>
                            <ResponsiveContainer>
                                <ReLineChart data={analysis.data}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip />
                                    <Line type="monotone" dataKey="sugar" stroke="#8884d8" name="Sugar" strokeWidth={3} />
                                    <Line type="monotone" dataKey="systolic" stroke="#82ca9d" name="BP (Sys)" strokeWidth={3} />
                                </ReLineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <button
                        onClick={() => setData(null)}
                        style={{
                            marginTop: '2rem',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            textDecoration: 'underline',
                            cursor: 'pointer'
                        }}
                    >
                        Upload a different file
                    </button>
                </div>
            )}
        </div>
    );
}

// Sub-component for individual cards
const VitalCard = ({ title, value, status, trend, unit }) => {
    const isGood = trend === 'improved' || status === 'good';
    const color = isGood ? 'var(--success-color)' : (status === 'warning' ? '#f59e0b' : 'var(--danger-color)');

    return (
        <div style={{
            background: 'white',
            padding: '1.5rem',
            borderRadius: '16px',
            borderLeft: `6px solid ${color}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
        }}>
            <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)', fontSize: '1.1rem' }}>{title}</h4>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', marginBottom: '1rem' }}>
                <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text-primary)' }}>{value || '--'}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{unit}</span>
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: color,
                fontWeight: 'bold',
                fontSize: '1rem'
            }}>
                {isGood ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                {isGood ? "Great Progress! ✅" : "Needs Improvement ⚠️"}
            </div>
        </div>
    );
};
