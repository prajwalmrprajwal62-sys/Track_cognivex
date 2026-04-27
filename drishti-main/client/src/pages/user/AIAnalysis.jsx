import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';

/* ───────── Vital Slider ───────── */
function VitalSlider({ label, value, min, max, unit, onChange, color }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
        <label style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>{label}</label>
        <span style={{ fontFamily: "'DM Mono', monospace", color: color || '#00c6ff', fontWeight: 700, fontSize: '0.85rem' }}>
          {value} {unit}
        </span>
      </div>
      <div style={{ position: 'relative', height: 6, background: 'var(--bg-surface)', borderRadius: 3 }}>
        <div style={{ position: 'absolute', left: 0, top: 0, height: '100%', width: `${pct}%`, background: color || '#00c6ff', borderRadius: 3, transition: 'width 0.2s ease' }} />
      </div>
      <input type="range" min={min} max={max} value={value}
        onChange={e => onChange(Number(e.target.value))}
        style={{ width: '100%', accentColor: color || '#00c6ff', marginTop: 4, cursor: 'pointer' }} />
    </div>
  );
}

/* ───────── Risk Gauge ───────── */
function RiskGauge({ score }) {
  const angle = -90 + (score / 10) * 180;
  const riskLabel = score >= 7 ? 'CRITICAL' : score >= 5 ? 'MODERATE' : 'LOW';
  const riskColor = score >= 7 ? '#ef4444' : score >= 5 ? '#f59e0b' : '#22c55e';
  return (
    <div style={{ textAlign: 'center' }}>
      <svg viewBox="0 0 200 120" style={{ width: 220, height: 130 }}>
        <path d="M10,100 A90,90 0 0,1 64,19" stroke="#22c55e" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d="M64,19 A90,90 0 0,1 136,19" stroke="#f59e0b" strokeWidth="14" fill="none" strokeLinecap="round" />
        <path d="M136,19 A90,90 0 0,1 190,100" stroke="#ef4444" strokeWidth="14" fill="none" strokeLinecap="round" />
        <line x1="100" y1="100" x2="100" y2="24" stroke="#f0f6ff" strokeWidth="3" strokeLinecap="round"
          transform={`rotate(${angle}, 100, 100)`}
          style={{ transition: 'transform 1.5s cubic-bezier(.4,2,.6,1)' }} />
        <circle cx="100" cy="100" r="7" fill="#00c6ff" />
        <circle cx="100" cy="100" r="3" fill="#020617" />
        <text x="100" y="118" textAnchor="middle"
          style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', fill: riskColor, fontWeight: 700 }}>
          {score.toFixed(1)} / 10
        </text>
      </svg>
      <div style={{ marginTop: 4 }}>
        <span style={{
          display: 'inline-block', padding: '4px 16px', borderRadius: 20,
          background: `${riskColor}20`, color: riskColor,
          fontWeight: 800, fontSize: '0.78rem', letterSpacing: '0.06em'
        }}>
          ⚠ {riskLabel} RISK
        </span>
      </div>
    </div>
  );
}

/* ───────── SHAP Factor Bar ───────── */
function ShapBar({ label, value, width, color, delay }) {
  const [animWidth, setAnimWidth] = useState('0%');
  useEffect(() => {
    const t = setTimeout(() => setAnimWidth(width), 100 + delay * 120);
    return () => clearTimeout(t);
  }, [width, delay]);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
      <span style={{ width: 155, fontSize: '0.78rem', fontWeight: 600, flexShrink: 0, color: 'var(--text-secondary)' }}>{label}</span>
      <div style={{ flex: 1, height: 12, background: '#0c1a2e', borderRadius: 6, overflow: 'hidden' }}>
        <div style={{
          height: '100%', borderRadius: 6, background: color,
          width: animWidth, transition: 'width 1s cubic-bezier(.4,0,.2,1)',
          boxShadow: `0 0 10px ${color}50`
        }} />
      </div>
      <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '0.78rem', color, fontWeight: 700, width: 40, textAlign: 'right' }}>
        +{value}
      </span>
    </div>
  );
}

/* ───────── Download Referral ───────── */
function downloadReferralReport(vitals, score) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Drishti Referral</title>
<style>body{font-family:system-ui;max-width:700px;margin:40px auto;padding:20px;color:#1e293b}
h1{color:#4f46e5}table{width:100%;border-collapse:collapse;margin:20px 0}td,th{padding:8px 12px;border:1px solid #e2e8f0;text-align:left}
th{background:#f1f5f9}.critical{color:#ef4444;font-weight:700}.footer{margin-top:30px;font-size:0.8rem;color:#94a3b8}</style></head>
<body><h1>🏥 Drishti Health — Referral Report</h1>
<p><strong>Patient:</strong> ${vitals.name} | <strong>Age:</strong> ${vitals.age} | <strong>Risk Score:</strong> <span class="critical">${score.toFixed(1)}/10 ${score >= 7 ? 'CRITICAL' : score >= 5 ? 'MODERATE' : 'LOW'}</span></p>
<table><tr><th>Vital</th><th>Value</th></tr>
<tr><td>BP</td><td>${vitals.bpSystolic}/${vitals.bpDiastolic} mmHg</td></tr>
<tr><td>Blood Glucose</td><td>${vitals.glucose} mg/dL</td></tr>
<tr><td>HbA1c</td><td>${vitals.hba1c}%</td></tr>
<tr><td>BMI</td><td>${vitals.bmi}</td></tr>
<tr><td>Smoking</td><td>${vitals.smoking ? 'Yes' : 'No'}</td></tr>
<tr><td>Family History</td><td>${vitals.familyHistory ? 'Yes' : 'No'}</td></tr></table>
<p>⚠️ <strong>Recommendation:</strong> Immediate referral to District Hospital Eye Department for comprehensive diabetic retinopathy screening.</p>
<div class="footer"><p>Powered by: YOLOv8 · RETFound · XGBoost+SHAP · Bhashini · ABHA</p>
<p>Generated: ${new Date().toLocaleString()}</p></div></body></html>`;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = 'Drishti_Referral_Report.html';
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ───────── Compute Score + SHAP ───────── */
function computeRisk(v) {
  let score = 0;
  const factors = [];

  // HbA1c
  const hba1cContrib = Math.min(3, Math.max(0, (v.hba1c - 5.5) * 1.1));
  score += hba1cContrib;
  if (hba1cContrib > 0.1) factors.push({ label: `HbA1c ${v.hba1c}%`, value: +hba1cContrib.toFixed(1), color: hba1cContrib > 2 ? '#ef4444' : '#f59e0b' });

  // BP
  const bpContrib = Math.min(2.5, Math.max(0, (v.bpSystolic - 120) * 0.06));
  score += bpContrib;
  if (bpContrib > 0.1) factors.push({ label: `BP Systolic ${v.bpSystolic}`, value: +bpContrib.toFixed(1), color: bpContrib > 1.5 ? '#ef4444' : '#f97316' });

  // Glucose
  const glucContrib = Math.min(2, Math.max(0, (v.glucose - 100) * 0.015));
  score += glucContrib;
  if (glucContrib > 0.1) factors.push({ label: `Blood Glucose ${v.glucose}`, value: +glucContrib.toFixed(1), color: glucContrib > 1.2 ? '#f97316' : '#f59e0b' });

  // BMI
  const bmiContrib = Math.min(1.2, Math.max(0, (v.bmi - 23) * 0.2));
  score += bmiContrib;
  if (bmiContrib > 0.1) factors.push({ label: `BMI ${v.bmi}`, value: +bmiContrib.toFixed(1), color: '#f59e0b' });

  // Age
  const ageContrib = Math.min(1, Math.max(0, (v.age - 35) * 0.05));
  score += ageContrib;
  if (ageContrib > 0.1) factors.push({ label: `Age ${v.age}`, value: +ageContrib.toFixed(1), color: '#f59e0b' });

  // Smoking
  if (v.smoking) { score += 0.8; factors.push({ label: 'Smoking', value: 0.8, color: '#ef4444' }); }

  // Family History
  if (v.familyHistory) { score += 0.5; factors.push({ label: 'Family History', value: 0.5, color: '#22c55e' }); }

  score = Math.min(10, score);
  factors.sort((a, b) => b.value - a.value);
  const maxVal = factors.length > 0 ? factors[0].value : 1;
  factors.forEach(f => { f.width = `${Math.max(8, (f.value / maxVal) * 100)}%`; });

  return { score, factors };
}

/* ═══════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════ */
export default function AIAnalysis() {
  const [tab, setTab] = useState('vitals');
  const [vitals, setVitals] = useState({
    name: '', age: 45, bpSystolic: 130, bpDiastolic: 85,
    glucose: 140, hba1c: 6.5, bmi: 24.0,
    smoking: false, familyHistory: false
  });
  const [analyzed, setAnalyzed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [riskData, setRiskData] = useState(null);
  const [fundusAnalyzed, setFundusAnalyzed] = useState(false);
  const [fundusScanning, setFundusScanning] = useState(false);
  const [fundusScanPct, setFundusScanPct] = useState(0);

  const leftRef = useRef(null);
  const rightRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(leftRef.current, { x: -30, opacity: 0, duration: 0.6, ease: 'power3.out' });
    });
    return () => ctx.revert();
  }, []);

  const updateVital = (key) => (val) => setVitals(prev => ({ ...prev, [key]: val }));

  const autoFillMeena = () => {
    setVitals({ name: 'Meena Devi', age: 48, bpSystolic: 155, bpDiastolic: 95,
      glucose: 210, hba1c: 8.2, bmi: 27.4, smoking: false, familyHistory: true });
    setAnalyzed(false);
    setRiskData(null);
  };

  const runAnalysis = () => {
    if (!vitals.name.trim()) { alert('Please enter a patient name'); return; }
    setLoading(true);
    setAnalyzed(false);
    setRiskData(null);
    setTimeout(() => {
      const data = computeRisk(vitals);
      setRiskData(data);
      setAnalyzed(true);
      setLoading(false);
      setTimeout(() => {
        if (rightRef.current) {
          gsap.fromTo(rightRef.current.children, { y: 20, opacity: 0 },
            { y: 0, opacity: 1, stagger: 0.12, duration: 0.5, ease: 'power2.out' });
        }
      }, 50);
    }, 1800);
  };

  const resetAnalysis = () => { setAnalyzed(false); setRiskData(null); setFundusAnalyzed(false); setFundusScanning(false); setFundusScanPct(0); };

  const analyzeFundus = () => {
    setFundusScanning(true);
    setFundusScanPct(0);
    setFundusAnalyzed(false);
    let pct = 0;
    const iv = setInterval(() => {
      pct += 4;
      setFundusScanPct(Math.min(pct, 100));
      if (pct >= 100) clearInterval(iv);
    }, 100);
    setTimeout(() => {
      clearInterval(iv);
      setFundusScanPct(100);
      setFundusScanning(false);
      setFundusAnalyzed(true);
    }, 2800);
  };

  const tabs = [
    { key: 'vitals', icon: '🩺', label: 'Vitals Input' },
    { key: 'fundus', icon: '👁️', label: 'Fundus Scan' },
    { key: 'voice', icon: '🎙️', label: 'Voice Input' },
    { key: 'ppg', icon: '💓', label: 'Camera PPG' },
  ];

  return (
    <div className="animate-fade-in" style={{ position: 'relative', zIndex: 1 }}>
      <div className="page-header">
        <h1>🧠 AI Risk Scoring & SHAP Analysis</h1>
        <p>XGBoost + SHAP-powered diabetic complication risk assessment</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 24 }}>
        {/* ──── LEFT: Input Panel ──── */}
        <div ref={leftRef} className="card-glass" style={{ height: 'fit-content' }}>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 22, flexWrap: 'wrap' }}>
            {tabs.map(t => (
              <button key={t.key} onClick={() => { setTab(t.key); resetAnalysis(); }}
                style={{
                  flex: '1 1 auto', padding: '10px 8px', borderRadius: 10, fontSize: '0.78rem',
                  fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  background: tab === t.key ? 'rgba(0,198,255,0.12)' : 'var(--bg-surface)',
                  border: `1.5px solid ${tab === t.key ? '#00c6ff' : 'var(--border)'}`,
                  color: tab === t.key ? '#00c6ff' : 'var(--text-muted)',
                  transition: 'all 0.2s ease',
                }}>
                <span>{t.icon}</span> {t.label}
              </button>
            ))}
          </div>

          {/* ─── Vitals Tab ─── */}
          {tab === 'vitals' && (
            <div>
              {/* Patient name */}
              <div className="input-group" style={{ marginBottom: 18 }}>
                <label>Patient Name</label>
                <input className="input-field" placeholder="Enter patient name"
                  value={vitals.name} onChange={e => updateVital('name')(e.target.value)} />
              </div>

              <VitalSlider label="Age" value={vitals.age} min={18} max={90} unit="yrs" onChange={updateVital('age')} color="#818cf8" />
              <VitalSlider label="BP Systolic" value={vitals.bpSystolic} min={80} max={220} unit="mmHg" onChange={updateVital('bpSystolic')} color={vitals.bpSystolic > 140 ? '#ef4444' : '#00c6ff'} />
              <VitalSlider label="BP Diastolic" value={vitals.bpDiastolic} min={50} max={140} unit="mmHg" onChange={updateVital('bpDiastolic')} color={vitals.bpDiastolic > 90 ? '#ef4444' : '#00c6ff'} />
              <VitalSlider label="Blood Glucose" value={vitals.glucose} min={60} max={400} unit="mg/dL" onChange={updateVital('glucose')} color={vitals.glucose > 180 ? '#f97316' : '#00c6ff'} />
              <VitalSlider label="HbA1c" value={vitals.hba1c} min={4} max={14} unit="%" onChange={updateVital('hba1c')} color={vitals.hba1c > 7 ? '#ef4444' : '#00c6ff'} />
              <VitalSlider label="BMI" value={vitals.bmi} min={15} max={45} unit="kg/m²" onChange={updateVital('bmi')} color={vitals.bmi > 27 ? '#f59e0b' : '#00c6ff'} />

              {/* Toggles */}
              <div style={{ display: 'flex', gap: 14, marginBottom: 20, flexWrap: 'wrap' }}>
                {[{ key: 'smoking', label: '🚬 Smoking' }, { key: 'familyHistory', label: '👨‍👩‍👧 Family History' }].map(t => (
                  <button key={t.key}
                    onClick={() => setVitals(p => ({ ...p, [t.key]: !p[t.key] }))}
                    style={{
                      flex: 1, padding: '10px 14px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 700,
                      background: vitals[t.key] ? 'rgba(239,68,68,0.12)' : 'var(--bg-surface)',
                      border: `1.5px solid ${vitals[t.key] ? '#ef4444' : 'var(--border)'}`,
                      color: vitals[t.key] ? '#ef4444' : 'var(--text-muted)',
                      transition: 'all 0.2s ease',
                    }}>
                    {t.label}: {vitals[t.key] ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>

              {/* Auto-fill + Analyze */}
              <button onClick={autoFillMeena}
                style={{
                  width: '100%', padding: '11px 18px', borderRadius: 10, marginBottom: 10,
                  background: 'rgba(99,102,241,0.08)', border: '1.5px solid var(--primary)',
                  color: 'var(--primary-light)', fontWeight: 700, fontSize: '0.85rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                ▶ Auto-Run Meena&apos;s Story
              </button>

              <button className="btn btn-primary btn-block btn-lg" onClick={runAnalysis} disabled={loading}>
                {loading ? '🔄 Running XGBoost + SHAP…' : '🧠 Compute Risk Score'}
              </button>
            </div>
          )}

          {/* ─── Fundus Tab ─── */}
          {tab === 'fundus' && (
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#00c6ff', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>👁️</span> Retinal Fundus Analysis
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>
                Upload or capture a fundus photograph for AI-powered diabetic retinopathy screening using RETFound vision transformer with Grad-CAM explainability.
              </p>

              {/* Fundus preview */}
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                <div style={{
                  width: 180, height: 180, borderRadius: '50%',
                  background: 'radial-gradient(circle at 35% 45%, #8b1a1a 0%, #5a0a0a 15%, #2d0404 30%, #1a0202 50%, #0a0101 70%, #000 100%)',
                  border: '2px solid rgba(255,100,50,0.25)',
                  boxShadow: 'inset 0 0 40px rgba(180,30,30,0.4), 0 0 20px rgba(0,0,0,0.5)',
                  position: 'relative', overflow: 'hidden',
                }}>
                  {fundusScanning && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      background: 'linear-gradient(180deg, transparent 0%, rgba(0,198,255,0.15) 50%, transparent 100%)',
                      animation: 'fundusSweep 1.5s ease-in-out infinite',
                    }} />
                  )}
                </div>
              </div>
              <style>{`@keyframes fundusSweep { 0%{transform:translateY(-100%)} 100%{transform:translateY(100%)} }`}</style>

              {/* Scan progress */}
              {fundusScanning && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Scanning retinal layers…</span>
                    <span style={{ fontSize: '0.78rem', color: '#00c6ff', fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fundusScanPct}%</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${fundusScanPct}%`, background: 'linear-gradient(90deg, #4f46e5, #00c6ff)', borderRadius: 3, transition: 'width 0.15s ease' }} />
                  </div>
                </div>
              )}

              <button className="btn btn-primary btn-block btn-lg" onClick={analyzeFundus} disabled={fundusScanning}>
                {fundusScanning ? '🔄 RETFound Analyzing…' : fundusAnalyzed ? '🔁 Re-Scan Fundus' : '👁️ Analyze Fundus Image'}
              </button>
            </div>
          )}

          {/* ─── Other tabs (placeholder) ─── */}
          {tab !== 'vitals' && tab !== 'fundus' && (
            <div style={{ textAlign: 'center', padding: '50px 20px', opacity: 0.7 }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>{tabs.find(t => t.key === tab)?.icon}</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 8 }}>
                {tabs.find(t => t.key === tab)?.label}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Module coming soon — use Vitals Input or Fundus Scan for full demo.
              </p>
            </div>
          )}
        </div>

        {/* ──── RIGHT: Results Panel ──── */}
        <div ref={rightRef}>
          {loading ? (
            <div className="card-glass" style={{ textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="loading-spinner" style={{ width: 60, height: 60, borderTopColor: '#00c6ff' }} />
              <h3 style={{ color: 'var(--text-primary)', marginTop: 24, fontWeight: 800 }}>Running Risk Models…</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: '0.85rem' }}>XGBoost + SHAP analysis in progress</p>
              <div style={{ width: '100%', maxWidth: 240, height: 6, background: 'var(--bg-surface)', borderRadius: 10, marginTop: 24, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '70%', background: 'linear-gradient(90deg, #4f46e5, #00c6ff)', borderRadius: 10, animation: 'shimmer 2s infinite linear', backgroundSize: '200% 100%' }} />
              </div>
            </div>
          ) : analyzed && riskData ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Patient + Risk Gauge */}
              <div className="card" style={{ borderLeft: '4px solid #00c6ff', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '1.4rem' }}>🏥</span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Patient: {vitals.name}</h3>
                  </div>
                  <span className="badge badge-info">XGBoost + SHAP</span>
                </div>
                <RiskGauge score={riskData.score} />
              </div>

              {/* SHAP Explainability */}
              <div className="card" style={{ borderLeft: '4px solid var(--primary)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>📊</span> SHAP Feature Importance
                </h4>
                {riskData.factors.map((f, i) => (
                  <ShapBar key={i} label={f.label} value={f.value} width={f.width} color={f.color} delay={i} />
                ))}
                {riskData.factors.length === 0 && (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>All vitals within normal range.</p>
                )}
              </div>

              {/* Clinical Recommendation */}
              <div className="card" style={{ borderTop: '1px solid rgba(16,185,129,0.2)', background: 'linear-gradient(135deg, var(--bg-card), rgba(16,185,129,0.05))' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 16, color: riskData.score >= 7 ? 'var(--danger)' : 'var(--success)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>💡</span> Clinical Recommendation
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {riskData.score >= 7 ? (
                    <>
                      <RecItem text="⚠️ CRITICAL: Immediate referral to District Hospital Eye Department for comprehensive retinopathy screening." />
                      <RecItem text="Start insulin therapy evaluation — HbA1c significantly above target." />
                      <RecItem text="Prescribe antihypertensive medication — BP exceeds safe threshold." />
                      <RecItem text="Schedule follow-up within 2 weeks with ophthalmologist." />
                    </>
                  ) : riskData.score >= 5 ? (
                    <>
                      <RecItem text="Schedule diabetic retinopathy screening within 1 month." />
                      <RecItem text="Review and optimize current diabetes management plan." />
                      <RecItem text="Lifestyle modification counseling recommended." />
                    </>
                  ) : (
                    <>
                      <RecItem text="Continue current management — vitals within acceptable range." />
                      <RecItem text="Annual diabetic screening recommended." />
                      <RecItem text="Maintain healthy lifestyle and regular check-ups." />
                    </>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => {
                  const submitted = JSON.parse(localStorage.getItem('userSubmittedReports') || '[]');
                  submitted.unshift({
                    id: Date.now(),
                    patientName: vitals.name || 'Anonymous Patient',
                    age: vitals.age,
                    type: 'Vitals & Risk Assessment',
                    date: new Date().toLocaleDateString(),
                    riskLevel: riskData.score >= 7 ? 'Critical' : riskData.score >= 5 ? 'Moderate' : 'Low',
                  });
                  localStorage.setItem('userSubmittedReports', JSON.stringify(submitted));
                  alert('Report securely sent to your assigned ASHA Worker!');
                }}>
                  📤 Send to ASHA Worker
                </button>
                <button className="btn btn-success" style={{ flex: 1 }}
                  onClick={() => downloadReferralReport(vitals, riskData.score)}>
                  📥 Report
                </button>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={resetAnalysis}>
                  🔄 New Scan
                </button>
              </div>
            </div>
          ) : tab === 'fundus' && fundusAnalyzed ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Side-by-side fundus */}
              <div className="card" style={{ borderLeft: '4px solid #00c6ff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>👁️</span> Fundus Analysis Result
                  </h3>
                  <span className="badge badge-danger">RETFound v2</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, justifyItems: 'center' }}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.78rem', color: '#7db3d8', marginBottom: 8, fontWeight: 700 }}>Original</p>
                    <div style={{
                      width: 160, height: 160, borderRadius: '50%',
                      background: 'radial-gradient(circle at 35% 45%, #8b1a1a 0%, #5a0a0a 15%, #2d0404 30%, #1a0202 50%, #0a0101 70%, #000 100%)',
                      border: '2px solid rgba(255,100,50,0.2)',
                      boxShadow: 'inset 0 0 40px rgba(180,30,30,0.4)',
                    }} />
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.78rem', color: '#ef4444', marginBottom: 8, fontWeight: 700 }}>AI Heatmap (Grad-CAM)</p>
                    <div style={{
                      width: 160, height: 160, borderRadius: '50%',
                      background: 'radial-gradient(circle at 40% 45%, rgba(239,68,68,0.9) 0%, rgba(180,30,30,0.7) 15%, #2d0404 35%, #0a0101 60%, #000 100%)',
                      border: '2px solid rgba(239,68,68,0.4)',
                      boxShadow: '0 0 30px rgba(239,68,68,0.35)',
                    }} />
                  </div>
                </div>
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <span style={{
                    display: 'inline-block', background: 'rgba(239,68,68,0.12)', color: '#ef4444',
                    border: '1px solid rgba(239,68,68,0.3)', padding: '8px 18px',
                    borderRadius: 20, fontSize: '0.82rem', fontWeight: 700,
                  }}>
                    Moderate Diabetic Retinopathy · Confidence: 78% · Lesions: 3 regions
                  </span>
                </div>
              </div>

              {/* Lesion detail */}
              <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>🔬</span> Detected Lesions
                </h4>
                {[
                  { name: 'Microaneurysms', count: 12, severity: 'Moderate', color: '#f97316' },
                  { name: 'Hard Exudates', count: 5, severity: 'Mild', color: '#f59e0b' },
                  { name: 'Hemorrhages', count: 3, severity: 'Moderate', color: '#ef4444' },
                ].map((l, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: i < 2 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: '50%', background: l.color }} />
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{l.name}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Count: {l.count}</span>
                      <span style={{ fontSize: '0.72rem', padding: '2px 10px', borderRadius: 12, background: `${l.color}18`, color: l.color, fontWeight: 700 }}>{l.severity}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* DR Grading */}
              <div className="card" style={{ background: 'linear-gradient(135deg, var(--bg-card), rgba(239,68,68,0.05))' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 14, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>📋</span> DR Grading (ICDR Scale)
                </h4>
                {[
                  { grade: 'Level 0', label: 'No DR', active: false },
                  { grade: 'Level 1', label: 'Mild NPDR', active: false },
                  { grade: 'Level 2', label: 'Moderate NPDR', active: true },
                  { grade: 'Level 3', label: 'Severe NPDR', active: false },
                  { grade: 'Level 4', label: 'Proliferative DR', active: false },
                ].map((g, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '8px 12px', marginBottom: 4,
                    borderRadius: 8, background: g.active ? 'rgba(239,68,68,0.1)' : 'transparent',
                    border: g.active ? '1px solid rgba(239,68,68,0.3)' : '1px solid transparent',
                  }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: '50%', fontSize: '0.65rem',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: g.active ? '#ef4444' : 'var(--bg-surface)', color: g.active ? '#fff' : 'var(--text-muted)',
                      fontWeight: 800,
                    }}>{g.active ? '✓' : i}</div>
                    <span style={{ fontSize: '0.82rem', fontWeight: g.active ? 800 : 500, color: g.active ? '#ef4444' : 'var(--text-muted)' }}>
                      {g.grade}: {g.label}
                    </span>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => {
                  const submitted = JSON.parse(localStorage.getItem('userSubmittedReports') || '[]');
                  submitted.unshift({
                    id: Date.now(),
                    patientName: vitals.name || 'Anonymous Patient',
                    age: vitals.age,
                    type: 'Fundus Retinal Scan',
                    date: new Date().toLocaleDateString(),
                    riskLevel: 'Moderate',
                  });
                  localStorage.setItem('userSubmittedReports', JSON.stringify(submitted));
                  alert('Fundus Scan securely sent to your assigned ASHA Worker!');
                }}>
                  📤 Send to ASHA Worker
                </button>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={resetAnalysis}>
                  🔄 New Scan
                </button>
              </div>
            </div>
          ) : (
            <div className="card-glass" style={{ textAlign: 'center', padding: '80px 20px', opacity: 0.8 }}>
              <div style={{ fontSize: '4rem', marginBottom: 20 }} className="float-anim">{tab === 'fundus' ? '👁️' : '🧠'}</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Awaiting Analysis</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 12, maxWidth: 320, margin: '12px auto' }}>
                {tab === 'fundus'
                  ? 'Click "Analyze Fundus Image" to run RETFound AI with Grad-CAM heatmap visualization.'
                  : 'Enter patient vitals and click "Compute Risk Score" to generate an AI-powered risk assessment with SHAP explainability.'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────── Small helper ───────── */
function RecItem({ text }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <div style={{ width: 18, height: 18, borderRadius: '50%', background: 'var(--secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: '#fff', marginTop: 2, flexShrink: 0 }}>→</div>
      <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{text}</span>
    </div>
  );
}
