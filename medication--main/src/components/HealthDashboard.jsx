import React, { useState } from 'react';
import {
    Download, Upload, Activity, CheckCircle, AlertTriangle, FileText, Pill, Target, TrendingUp
} from 'lucide-react';
import { parseExcel, analyzeTrends, getDemoData, generateHealthTemplate } from '../utils/VitalAnalyzer';
import {
    LineChart as ReLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, Legend, BarChart, Bar
} from 'recharts';
import { motion } from 'framer-motion';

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
            const analyzed = analyzeTrends(parsedData);
            setData(parsedData.vitals);
            setAnalysis(analyzed);
        } catch (err) {
            setError("Failed to parse file. Please use the provided template.");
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
            setData(parsedData.vitals);
            setAnalysis(analyzed);
            setLoading(false);
        }, 800);
    };

    return (
        <div className="glass-panel" style={{ padding: '2rem', marginTop: '3rem', minHeight: '600px' }}>

            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="p-3 bg-primary/10 rounded-2xl">
                        <Activity size={32} color="var(--primary-color)" />
                    </div>
                    <div>
                        <h2 style={{ margin: 0, fontSize: '2rem', color: 'var(--text-primary)' }}>Health Analytics</h2>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                            Advanced Medication Effectiveness & Vital Trends
                        </p>
                    </div>
                </div>
                {!data && (
                    <button
                        onClick={generateHealthTemplate}
                        className="btn-primary"
                        style={{ background: '#10b981', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.8rem 1.5rem', borderRadius: '14px' }}
                    >
                        <Download size={20} />
                        Get Excel Template
                    </button>
                )}
            </div>

            {/* Upload Section */}
            {!data && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        border: '3px dashed var(--accent-color)',
                        borderRadius: '28px',
                        padding: '5rem 2rem',
                        textAlign: 'center',
                        background: 'rgba(255, 255, 255, 0.4)',
                        backdropFilter: 'blur(10px)'
                    }}
                >
                    <div style={{ marginBottom: '2rem' }}>
                        <div className="inline-block p-6 bg-accent/10 rounded-full mb-4">
                            <Upload size={64} color="var(--accent-color)" />
                        </div>
                        <h3 style={{ color: 'var(--text-primary)', fontSize: '2.2rem', fontWeight: '800', marginBottom: '1rem' }}>Analyze Your Health</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
                            Upload the MedRemind Excel template to visualize how your medications are impacting your vitals over time.
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        <label className="btn-primary" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.7rem', padding: '1.2rem 2.5rem', fontSize: '1.1rem' }}>
                            <input
                                type="file"
                                accept=".xlsx, .xls"
                                onChange={(e) => e.target.files[0] && processFile(e.target.files[0])}
                                style={{ display: 'none' }}
                            />
                            <FileText size={24} />
                            Upload My Records
                        </label>

                        <button
                            onClick={loadDemo}
                            className="btn-secondary"
                            style={{ padding: '1.2rem 2.5rem', fontSize: '1.1rem', background: 'white' }}
                        >
                            Try Demo Data
                        </button>
                    </div>
                    {loading && <div style={{ marginTop: '3rem' }} className="animate-bounce text-primary text-xl font-bold">🔬 Processing Multi-Sheet Health Data...</div>}
                    {error && <div style={{ marginTop: '2rem', padding: '1rem', background: '#fee2e2', color: '#b91c1c', borderRadius: '12px', display: 'inline-block' }}>{error}</div>}
                </motion.div>
            )}

            {/* Results View */}
            {analysis && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', animation: 'fadeIn 0.8s ease-out' }}>

                    {/* Vitals Summary Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        <VitalCard title="Current BP (Sys)" value={analysis.bp.value} status={analysis.bp.status} trend={analysis.bp.trend} unit="mmHg" />
                        <VitalCard title="Avg Blood Sugar" value={analysis.sugar.value} status={analysis.sugar.status} trend={analysis.sugar.trend} unit="mg/dL" />
                        <VitalCard title="Overall Compliance" value={`${Math.round((analysis.compliance.onTime / analysis.compliance.total) * 100)}%`} status="good" unit="Adherence" icon={<Target size={24} />} />
                    </div>

                    {/* Row 2: Compliance & Effectiveness */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
                        {/* Compliance Section */}
                        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '2rem', fontSize: '1.4rem' }}>
                                <div className="p-2 bg-primary/10 rounded-lg"><Target size={22} color="var(--primary-color)" /></div>
                                Medication Adherence
                            </h3>
                            <div style={{ height: '300px' }}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie
                                            data={[
                                                { name: 'On Time', value: analysis.compliance.onTime },
                                                { name: 'Late', value: analysis.compliance.late },
                                                { name: 'Missed', value: analysis.compliance.missed }
                                            ]}
                                            innerRadius={70}
                                            outerRadius={100}
                                            paddingAngle={8}
                                            dataKey="value"
                                        >
                                            <Cell fill="#10b981" />
                                            <Cell fill="#f59e0b" />
                                            <Cell fill="#ef4444" />
                                        </Pie>
                                        <Tooltip />
                                        <Legend verticalAlign="bottom" height={36} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Effectiveness Bar Chart */}
                        <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '2rem', fontSize: '1.4rem' }}>
                                <div className="p-2 bg-primary/10 rounded-lg"><Pill size={22} color="var(--primary-color)" /></div>
                                Effectiveness After Dose
                            </h3>
                            <div style={{ height: '300px' }}>
                                <ResponsiveContainer>
                                    <BarChart data={analysis.effectiveness}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                        <XAxis dataKey="name" axisLine={false} tickLine={false} />
                                        <YAxis axisLine={false} tickLine={false} />
                                        <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                                        <Legend />
                                        <Bar dataKey="avgSys" name="Avg BP (Sys)" fill="var(--primary-color)" radius={[6, 6, 0, 0]} />
                                        <Bar dataKey="avgSugar" name="Avg Sugar" fill="var(--accent-color)" radius={[6, 6, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Row 3: Main Trend Chart */}
                    <div className="glass-panel" style={{ padding: '2.5rem', borderRadius: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                                <TrendingUp size={24} color="var(--primary-color)" />
                                7-Day Detailed Trends
                            </h3>
                            <div style={{ fontSize: '0.9rem', color: 'var(--success-color)', fontWeight: 'bold' }}>
                                💊 Markers indicate medication times
                            </div>
                        </div>
                        <div style={{ height: '400px', width: '100%' }}>
                            <ResponsiveContainer>
                                <ReLineChart data={analysis.data}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} />
                                    <YAxis axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Legend />
                                    <Line
                                        type="monotone"
                                        dataKey="sugar"
                                        stroke="var(--accent-color)"
                                        name="Sugar"
                                        strokeWidth={4}
                                        dot={{ r: 6, fill: 'var(--accent-color)', strokeWidth: 0 }}
                                        activeDot={{ r: 9, strokeWidth: 0 }}
                                    />
                                    <Line
                                        type="monotone"
                                        dataKey="systolic"
                                        stroke="var(--primary-color)"
                                        name="BP (Systolic)"
                                        strokeWidth={4}
                                        dot={{ r: 6, fill: 'var(--primary-color)', strokeWidth: 0 }}
                                        activeDot={{ r: 9, strokeWidth: 0 }}
                                    />
                                </ReLineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Row 4: Daily Compliance Line Chart */}
                    <div className="glass-panel" style={{ padding: '2rem', borderRadius: '24px' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '2rem', fontSize: '1.4rem' }}>
                            <div className="p-2 bg-primary/10 rounded-lg"><CheckCircle size={22} color="var(--primary-color)" /></div>
                            Daily Compliance Rate (%)
                        </h3>
                        <div style={{ height: '250px' }}>
                            <ResponsiveContainer>
                                <ReLineChart data={analysis.dailyCompliance}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(0,0,0,0.05)" />
                                    <XAxis dataKey="date" axisLine={false} tickLine={false} />
                                    <YAxis domain={[0, 100]} axisLine={false} tickLine={false} />
                                    <Tooltip />
                                    <Line
                                        type="stepAfter"
                                        dataKey="rate"
                                        stroke="#10b981"
                                        name="Adherence"
                                        strokeWidth={3}
                                        dot={{ r: 4 }}
                                    />
                                </ReLineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <button
                        onClick={() => {
                            setData(null);
                            setAnalysis(null);
                        }}
                        className="btn-secondary"
                        style={{ alignSelf: 'center', padding: '1rem 2rem', borderRadius: '12px', border: '1px solid #ddd' }}
                    >
                        Start New Analysis
                    </button>
                </div>
            )}
        </div>
    );
}

const VitalCard = ({ title, value, status, trend, unit, icon }) => {
    const isGood = trend === 'improved' || status === 'good';
    const color = isGood ? '#10b981' : (status === 'warning' ? '#f59e0b' : '#ef4444');

    return (
        <div style={{
            background: 'white',
            padding: '1.8rem',
            borderRadius: '24px',
            borderLeft: `8px solid ${color}`,
            boxShadow: '0 10px 25px -5px rgba(0,0,0,0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h4 style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '1.1rem', fontWeight: 'bold' }}>{title}</h4>
                {icon && <div style={{ color: 'var(--primary-color)' }}>{icon}</div>}
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.6rem', margin: '0.5rem 0' }}>
                <span style={{ fontSize: '2.8rem', fontWeight: '900', color: 'var(--text-primary)', letterSpacing: '-1px' }}>{value}</span>
                <span style={{ color: 'var(--text-secondary)', fontWeight: 'bold', fontSize: '0.9rem', textTransform: 'uppercase' }}>{unit}</span>
            </div>

            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.6rem',
                color: color,
                fontWeight: '800',
                fontSize: '1rem',
                background: `${color}10`,
                padding: '0.6rem 1rem',
                borderRadius: '12px',
                width: 'fit-content'
            }}>
                {isGood ? <CheckCircle size={20} /> : <AlertTriangle size={20} />}
                {isGood ? "Great Progress" : "Caution Required"}
            </div>
        </div>
    );
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        const item = payload[0].payload;
        return (
            <div className="glass-panel" style={{
                padding: '1.5rem',
                border: '1px solid rgba(0,0,0,0.1)',
                boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
                minWidth: '200px'
            }}>
                <div style={{ borderBottom: '1px solid #eee', paddingBottom: '0.5rem', marginBottom: '0.8rem' }}>
                    <p style={{ fontWeight: '900', margin: 0 }}>{label}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#666' }}>Recorded at {item.time}</p>
                </div>
                {payload.map((p, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '0.4rem 0' }}>
                        <span style={{ color: p.color, fontWeight: 'bold' }}>{p.name}:</span>
                        <span style={{ fontWeight: '800' }}>{p.value}</span>
                    </div>
                ))}
                {item.medsTaken && item.medsTaken !== 'None' && (
                    <div style={{ marginTop: '1rem', padding: '0.8rem', background: '#ecfdf5', borderRadius: '10px', border: '1px solid #10b98140' }}>
                        <p style={{ margin: 0, color: '#047857', fontWeight: 'bold', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <Pill size={16} /> Taken: {item.medsTaken}
                        </p>
                    </div>
                )}
            </div>
        );
    }
    return null;
};
