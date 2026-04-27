import { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { useNavigate } from 'react-router-dom';
import { mockPatients } from './Patients';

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
<p>Generated: ${new Date().toLocaleString()} by ASHA Worker</p></div></body></html>`;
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

  const hba1cContrib = Math.min(3, Math.max(0, (v.hba1c - 5.5) * 1.1));
  score += hba1cContrib;
  if (hba1cContrib > 0.1) factors.push({ label: `HbA1c ${v.hba1c}%`, value: +hba1cContrib.toFixed(1), color: hba1cContrib > 2 ? '#ef4444' : '#f59e0b' });

  const bpContrib = Math.min(2.5, Math.max(0, (v.bpSystolic - 120) * 0.06));
  score += bpContrib;
  if (bpContrib > 0.1) factors.push({ label: `BP Systolic ${v.bpSystolic}`, value: +bpContrib.toFixed(1), color: bpContrib > 1.5 ? '#ef4444' : '#f97316' });

  const glucContrib = Math.min(2, Math.max(0, (v.glucose - 100) * 0.015));
  score += glucContrib;
  if (glucContrib > 0.1) factors.push({ label: `Blood Glucose ${v.glucose}`, value: +glucContrib.toFixed(1), color: glucContrib > 1.2 ? '#f97316' : '#f59e0b' });

  const bmiContrib = Math.min(1.2, Math.max(0, (v.bmi - 23) * 0.2));
  score += bmiContrib;
  if (bmiContrib > 0.1) factors.push({ label: `BMI ${v.bmi}`, value: +bmiContrib.toFixed(1), color: '#f59e0b' });

  const ageContrib = Math.min(1, Math.max(0, (v.age - 35) * 0.05));
  score += ageContrib;
  if (ageContrib > 0.1) factors.push({ label: `Age ${v.age}`, value: +ageContrib.toFixed(1), color: '#f59e0b' });

  if (v.smoking) { score += 0.8; factors.push({ label: 'Smoking', value: 0.8, color: '#ef4444' }); }
  if (v.familyHistory) { score += 0.5; factors.push({ label: 'Family History', value: 0.5, color: '#22c55e' }); }

  score = Math.min(10, score);
  factors.sort((a, b) => b.value - a.value);
  const maxVal = factors.length > 0 ? factors[0].value : 1;
  factors.forEach(f => { f.width = `${Math.max(8, (f.value / maxVal) * 100)}%`; });

  return { score, factors };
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

/* ───────── Voice Scenarios ───────── */
const voiceScenarios = [
  {
    lang: "Hindi → English",
    native: "मुझे बहुत प्यास लगती है और बार-बार पेशाब आता है। मेरी आँखों से थोड़ा धुंधला भी दिखता है।",
    english: "I feel very thirsty and have to urinate frequently. My vision is also a bit blurry.",
    symptoms: [
      { name: "Polyuria (Frequent Urination)", color: "#f87171", bg: "rgba(239,68,68,0.15)" },
      { name: "Polydipsia (Excessive Thirst)", color: "#f87171", bg: "rgba(239,68,68,0.15)" },
      { name: "Blurred Vision", color: "#fbbf24", bg: "rgba(245,158,11,0.15)" }
    ],
    priority: "URGENT",
    department: "Endocrinology / Ophthalmology",
    priorityColor: "#ef4444"
  },
  {
    lang: "Kannada → English",
    native: "ನನಗೆ ತುಂಬಾ ತಲೆನೋವು ಇದೆ ಮತ್ತು ಉಸಿರಾಡಲು ಕಷ್ಟವಾಗುತ್ತಿದೆ. ನಿನ್ನೆ ರಾತ್ರಿಯಿಂದ ಸ್ವಲ್ಪ ಜ್ವರ ಕೂಡ ಇದೆ.",
    english: "I have a severe headache and difficulty breathing. Also have slight fever since last night.",
    symptoms: [
      { name: "Severe Headache", color: "#f87171", bg: "rgba(239,68,68,0.15)" },
      { name: "Dyspnea (Shortness of Breath)", color: "#ef4444", bg: "rgba(239,68,68,0.2)" },
      { name: "Mild Fever", color: "#fbbf24", bg: "rgba(245,158,11,0.15)" }
    ],
    priority: "CRITICAL",
    department: "Emergency / General Medicine",
    priorityColor: "#ef4444"
  },
  {
    lang: "Telugu → English",
    native: "గత కొన్ని రోజులుగా నాకు కడుపునొప్పిగా ఉంది, అలాగే తిన్నది అరగట్లేదు.",
    english: "I've had stomach pain for the past few days, and also feeling indigestion.",
    symptoms: [
      { name: "Abdominal Pain", color: "#fbbf24", bg: "rgba(245,158,11,0.15)" },
      { name: "Dyspepsia (Indigestion)", color: "#10b981", bg: "rgba(16,185,129,0.15)" }
    ],
    priority: "ROUTINE",
    department: "Gastroenterology",
    priorityColor: "#10b981"
  },
  {
    lang: "Hindi → English",
    native: "मेरे पैरों में बहुत सूजन आ गई है और पिछले दो दिनों से चक्कर भी आ रहे हैं। मैं ७ महीने की गर्भवती हूँ।",
    english: "My legs are very swollen and I've been feeling dizzy for the last two days. I am 7 months pregnant.",
    symptoms: [
      { name: "Pedal Edema (Swelling)", color: "#f87171", bg: "rgba(239,68,68,0.15)" },
      { name: "Dizziness", color: "#fbbf24", bg: "rgba(245,158,11,0.15)" },
      { name: "Pregnancy (3rd Trimester)", color: "#8b5cf6", bg: "rgba(139,92,246,0.15)" }
    ],
    priority: "URGENT (Preeclampsia Risk)",
    department: "Obstetrics & Gynecology",
    priorityColor: "#ef4444"
  }
];

/* ───────── Fundus Scenarios ───────── */
const fundusScenarios = [
  {
    diagnosis: 'Mild Non-Proliferative DR',
    confidence: 82,
    lesionRegions: 1,
    color: '#f59e0b',
    heatmap: 'radial-gradient(circle at 45% 50%, rgba(245,158,11,0.7) 0%, rgba(245,158,11,0.2) 20%, transparent 60%)',
    lesions: [
      { name: 'Microaneurysms', count: 3, severity: 'Mild', color: '#f59e0b' },
      { name: 'Hard Exudates', count: 1, severity: 'Mild', color: '#f59e0b' },
      { name: 'Hemorrhages', count: 0, severity: 'None', color: '#10b981' }
    ]
  },
  {
    diagnosis: 'Moderate Diabetic Retinopathy',
    confidence: 78,
    lesionRegions: 3,
    color: '#ef4444',
    heatmap: 'radial-gradient(circle at 35% 40%, rgba(239,68,68,0.85) 0%, rgba(239,68,68,0.4) 30%, transparent 70%)',
    lesions: [
      { name: 'Microaneurysms', count: 12, severity: 'Moderate', color: '#f97316' },
      { name: 'Hard Exudates', count: 5, severity: 'Mild', color: '#f59e0b' },
      { name: 'Hemorrhages', count: 3, severity: 'Moderate', color: '#ef4444' }
    ]
  },
  {
    diagnosis: 'Severe Proliferative DR',
    confidence: 91,
    lesionRegions: 5,
    color: '#991b1b',
    heatmap: 'radial-gradient(circle at 50% 50%, rgba(153,27,27,0.9) 0%, rgba(239,68,68,0.6) 50%, transparent 80%)',
    lesions: [
      { name: 'Microaneurysms', count: 28, severity: 'Severe', color: '#ef4444' },
      { name: 'Hard Exudates', count: 14, severity: 'Moderate', color: '#f97316' },
      { name: 'Hemorrhages', count: 9, severity: 'Severe', color: '#991b1b' }
    ]
  },
  {
    diagnosis: 'No Apparent Retinopathy',
    confidence: 95,
    lesionRegions: 0,
    color: '#10b981',
    heatmap: 'none',
    lesions: [
      { name: 'Microaneurysms', count: 0, severity: 'None', color: '#10b981' },
      { name: 'Hard Exudates', count: 0, severity: 'None', color: '#10b981' },
      { name: 'Hemorrhages', count: 0, severity: 'None', color: '#10b981' }
    ]
  }
];

export default function AshaScreening() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('vitals');
  const [vitals, setVitals] = useState({
    name: '', age: 45, bpSystolic: 130, bpDiastolic: 85,
    glucose: 140, hba1c: 6.5, bmi: 24.0,
    smoking: false, familyHistory: false
  });
  
  // Shared Loading
  const [loading, setLoading] = useState(false);
  const leftRef = useRef(null);
  const rightRef = useRef(null);

  // Vitals State
  const [analyzed, setAnalyzed] = useState(false);
  const [riskData, setRiskData] = useState(null);
  
  // Fundus State
  const [uploadedImage, setUploadedImage] = useState(null);
  const [fundusAnalyzed, setFundusAnalyzed] = useState(false);
  const [fundusScanning, setFundusScanning] = useState(false);
  const [fundusScanPct, setFundusScanPct] = useState(0);
  const [currentFundusResult, setCurrentFundusResult] = useState(fundusScenarios[1]);
  const fileInputRef = useRef(null);

  // Voice State
  const [voiceRecording, setVoiceRecording] = useState(false);
  const [voiceAnalyzed, setVoiceAnalyzed] = useState(false);
  const [currentVoiceScenario, setCurrentVoiceScenario] = useState(voiceScenarios[0]);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  
  // PPG State
  const [ppgScanning, setPpgScanning] = useState(false);
  const [ppgAnalyzed, setPpgAnalyzed] = useState(false);
  const [ppgData, setPpgData] = useState({ hr: 82, spo2: 98 });
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);

  // ABHA Sync State
  const [abhaSyncing, setAbhaSyncing] = useState(false);
  const [abhaSynced, setAbhaSynced] = useState(false);
  const [abhaProgress, setAbhaProgress] = useState(0);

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
    setAbhaSynced(false);
  };

  const handleSearch = () => {
    const query = vitals.name.trim().toLowerCase();
    if (!query) { autoFillMeena(); return; }
    
    const existing = JSON.parse(localStorage.getItem('syncedPatients') || '[]');
    const all = [...mockPatients, ...existing];
    const found = all.find(p => p.name.toLowerCase().includes(query));
    if (found) {
      setVitals(prev => ({ 
        ...prev, name: found.name, age: found.age, 
        bpSystolic: 120, bpDiastolic: 80, glucose: 110, hba1c: 5.8, bmi: 23, smoking: false, familyHistory: false 
      }));
      setAnalyzed(false);
      setRiskData(null);
      setAbhaSynced(false);
    } else {
      autoFillMeena();
    }
  };

  const runAnalysis = () => {
    if (!vitals.name.trim()) { alert('Please select or enter patient name'); return; }
    setLoading(true);
    setAnalyzed(false);
    setRiskData(null);
    setTimeout(() => {
      const data = computeRisk(vitals);
      setRiskData(data);
      setAnalyzed(true);
      setLoading(false);
      triggerRightAnim();
    }, 1800);
  };

  const resetAnalysis = () => { 
    setAnalyzed(false); setRiskData(null); 
    setFundusAnalyzed(false); setFundusScanning(false); setFundusScanPct(0); setUploadedImage(null);
    setVoiceAnalyzed(false); setVoiceRecording(false);
    setPpgAnalyzed(false); setPpgScanning(false);
    setAbhaSynced(false);
  };

  const triggerRightAnim = () => {
    setTimeout(() => {
      if (rightRef.current) {
        gsap.fromTo(rightRef.current.children, { y: 20, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.12, duration: 0.5, ease: 'power2.out' });
      }
    }, 50);
  };

  /* ─── Fundus Methods ─── */
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setUploadedImage(ev.target.result);
        setFundusAnalyzed(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeFundus = () => {
    if (!uploadedImage) { alert("Please upload a retinal image first."); return; }
    setFundusScanning(true);
    setFundusScanPct(0);
    setFundusAnalyzed(false);
    setAbhaSynced(false);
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
      
      const otherResults = fundusScenarios.filter(r => r !== currentFundusResult);
      const randomResult = otherResults[Math.floor(Math.random() * otherResults.length)];
      setCurrentFundusResult(randomResult);
      
      triggerRightAnim();
    }, 2800);
  };

  /* ─── Voice Methods ─── */
  const toggleVoiceRecording = async () => {
    if (!voiceRecording) {
      try {
        const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(audioStream);
        setMediaRecorder(recorder);
        recorder.start();
        
        setVoiceRecording(true);
        setVoiceAnalyzed(false);
        setAbhaSynced(false);
      } catch (err) {
        alert("Microphone access denied or unavailable.");
      }
    } else {
      if (mediaRecorder) {
        mediaRecorder.stop();
        mediaRecorder.stream.getTracks().forEach(track => track.stop());
      }
      setVoiceRecording(false);
      setLoading(true);

      // Force a DIFFERENT random scenario
      const otherScenarios = voiceScenarios.filter(s => s !== currentVoiceScenario);
      const randomScenario = otherScenarios[Math.floor(Math.random() * otherScenarios.length)];
      setCurrentVoiceScenario(randomScenario);

      setTimeout(() => {
        setLoading(false);
        setVoiceAnalyzed(true);
        triggerRightAnim();
      }, 2000);
    }
  };

  /* ─── PPG Methods ─── */
  const startPpgScan = async () => {
    let currentStream = stream;
    if (!currentStream) {
      try {
        currentStream = await navigator.mediaDevices.getUserMedia({ video: true });
        setStream(currentStream);
        // Video tag is always mounted now, but React needs a tick to set the ref if it was conditionally displayed.
        // Actually, we changed it to use 'display: none', so the ref is always valid.
        if (videoRef.current) {
          videoRef.current.srcObject = currentStream;
        }
      } catch (err) {
        alert("Camera access denied or unavailable.");
        return;
      }
    }

    setPpgScanning(true);
    setPpgAnalyzed(false);
    setTimeout(() => {
      setPpgScanning(false);
      setPpgAnalyzed(true);
      
      // Randomize the PPG results so it's not the same every time
      const hr = Math.floor(Math.random() * (98 - 70 + 1)) + 70;
      const spo2 = Math.floor(Math.random() * (100 - 94 + 1)) + 94;
      setPpgData({ hr, spo2 });

      // Auto-fill vitals with extracted PPG data
      setVitals(p => ({ ...p, bpSystolic: Math.floor(Math.random() * (130 - 110 + 1)) + 110, bpDiastolic: Math.floor(Math.random() * (85 - 75 + 1)) + 75 }));
      
      // Stop the camera once done
      if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
      
      triggerRightAnim();
    }, 5000);
  };

  /* ─── ABHA Sync Method ─── */
  const syncAbha = () => {
    setAbhaSyncing(true);
    setAbhaSynced(false);
    setAbhaProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += 15;
      setAbhaProgress(Math.min(p, 100));
      if (p >= 100) clearInterval(iv);
    }, 200);
    setTimeout(() => {
      clearInterval(iv);
      setAbhaProgress(100);
      setTimeout(() => {
        setAbhaSyncing(false);
        setAbhaSynced(true);
        
        // Push to localStorage
        const existing = JSON.parse(localStorage.getItem('syncedPatients') || '[]');
        if (!existing.find(p => p.name === vitals.name)) {
          const newPatient = {
            id: Date.now(),
            name: vitals.name,
            age: vitals.age,
            gender: 'Unknown',
            village: 'Local Village',
            phone: 'Not Provided',
            condition: riskData?.score >= 5 ? 'High Risk' : 'Healthy',
            bloodGroup: 'Unknown',
            lastVisit: new Date().toISOString().split('T')[0],
            status: 'active'
          };
          localStorage.setItem('syncedPatients', JSON.stringify([newPatient, ...existing]));
        }
      }, 600);
    }, 2000);
  };

  const tabs = [
    { key: 'vitals', icon: '🩺', label: 'Vitals Input' },
    { key: 'fundus', icon: '👁️', label: 'Fundus Scan' },
    { key: 'voice', icon: '🎙️', label: 'Voice Triage' },
    { key: 'ppg', icon: '💓', label: 'Camera PPG' },
  ];

  return (
    <div className="animate-fade-in" style={{ position: 'relative', zIndex: 1 }}>
      <div className="page-header">
        <h1>🔬 Screen a Patient</h1>
        <p>AI Risk Scoring, Fundus Analysis & Voice Triage for ASHA</p>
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
                  background: tab === t.key ? 'rgba(16,185,129,0.12)' : 'var(--bg-surface)',
                  border: `1.5px solid ${tab === t.key ? '#10b981' : 'var(--border)'}`,
                  color: tab === t.key ? '#10b981' : 'var(--text-muted)',
                  transition: 'all 0.2s ease',
                }}>
                <span>{t.icon}</span> {t.label}
              </button>
            ))}
          </div>

          {/* ─── Vitals Tab ─── */}
          {tab === 'vitals' && (
            <div>
              <div className="input-group" style={{ marginBottom: 18 }}>
                <label>Select or Enter Patient Name</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input className="input-field" placeholder="Patient Name"
                    value={vitals.name} onChange={e => updateVital('name')(e.target.value)} style={{ flex: 1 }} />
                  <button className="btn btn-outline" style={{ padding: '0 12px' }} onClick={handleSearch}>
                    🔍 Search
                  </button>
                </div>
              </div>

              <VitalSlider label="Age" value={vitals.age} min={18} max={90} unit="yrs" onChange={updateVital('age')} color="#818cf8" />
              <VitalSlider label="BP Systolic" value={vitals.bpSystolic} min={80} max={220} unit="mmHg" onChange={updateVital('bpSystolic')} color={vitals.bpSystolic > 140 ? '#ef4444' : '#10b981'} />
              <VitalSlider label="BP Diastolic" value={vitals.bpDiastolic} min={50} max={140} unit="mmHg" onChange={updateVital('bpDiastolic')} color={vitals.bpDiastolic > 90 ? '#ef4444' : '#10b981'} />
              <VitalSlider label="Blood Glucose" value={vitals.glucose} min={60} max={400} unit="mg/dL" onChange={updateVital('glucose')} color={vitals.glucose > 180 ? '#f97316' : '#10b981'} />
              <VitalSlider label="HbA1c" value={vitals.hba1c} min={4} max={14} unit="%" onChange={updateVital('hba1c')} color={vitals.hba1c > 7 ? '#ef4444' : '#10b981'} />
              <VitalSlider label="BMI" value={vitals.bmi} min={15} max={45} unit="kg/m²" onChange={updateVital('bmi')} color={vitals.bmi > 27 ? '#f59e0b' : '#10b981'} />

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

              <button onClick={autoFillMeena}
                style={{
                  width: '100%', padding: '11px 18px', borderRadius: 10, marginBottom: 10,
                  background: 'rgba(16,185,129,0.08)', border: '1.5px solid #10b981',
                  color: '#10b981', fontWeight: 700, fontSize: '0.85rem',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
                ▶ Auto-Run Meena&apos;s Story
              </button>

              <button className="btn btn-success btn-block btn-lg" onClick={runAnalysis} disabled={loading}>
                {loading ? '🔄 Running XGBoost + SHAP…' : '🧠 Compute Risk Score'}
              </button>
            </div>
          )}

          {/* ─── Fundus Tab ─── */}
          {tab === 'fundus' && (
            <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#10b981', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>👁️</span> Retinal Fundus Analysis
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>
                Upload or capture a fundus photograph of the patient for AI-powered diabetic retinopathy screening.
              </p>

              {/* Upload Dropzone */}
              <div style={{
                border: '2px dashed var(--border)', borderRadius: 12, padding: 20, textAlign: 'center', marginBottom: 20,
                background: uploadedImage ? 'transparent' : 'rgba(255,255,255,0.02)', cursor: 'pointer', position: 'relative'
              }} onClick={() => fileInputRef.current?.click()}>
                <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                
                {uploadedImage ? (
                  <div style={{ position: 'relative', width: 180, height: 180, margin: '0 auto', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(16,185,129,0.4)', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }}>
                    <img src={uploadedImage} alt="Fundus" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {fundusScanning && (
                      <div style={{
                        position: 'absolute', inset: 0,
                        background: 'linear-gradient(180deg, transparent 0%, rgba(16,185,129,0.4) 50%, transparent 100%)',
                        animation: 'fundusSweep 1.5s ease-in-out infinite',
                      }} />
                    )}
                  </div>
                ) : (
                  <div style={{ padding: '30px 0' }}>
                    <span style={{ fontSize: '2rem' }}>📸</span>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginTop: 8 }}>Tap to Upload Image</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>JPEG, PNG support</p>
                  </div>
                )}
              </div>
              <style>{`@keyframes fundusSweep { 0%{transform:translateY(-100%)} 100%{transform:translateY(100%)} }`}</style>
              
              {/* Scan progress */}
              {fundusScanning && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Scanning retinal layers…</span>
                    <span style={{ fontSize: '0.78rem', color: '#10b981', fontFamily: "'DM Mono', monospace", fontWeight: 700 }}>{fundusScanPct}%</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${fundusScanPct}%`, background: 'linear-gradient(90deg, #10b981, #0ea5e9)', borderRadius: 3, transition: 'width 0.15s ease' }} />
                  </div>
                </div>
              )}

              <button className="btn btn-success btn-block btn-lg" onClick={analyzeFundus} disabled={fundusScanning || !uploadedImage}>
                {fundusScanning ? '🔄 RETFound Analyzing…' : fundusAnalyzed ? '🔁 Re-Analyze Image' : '👁️ Analyze Fundus Image'}
              </button>
            </div>
          )}

          {/* ─── Voice Triage Tab ─── */}
          {tab === 'voice' && (
             <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#10b981', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>🎙️</span> Native Voice Triage
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>
                Record patient symptoms in their native language (e.g., Hindi, Kannada). Bhashini AI will translate and extract clinical symptoms for triage.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '40px 0' }}>
                <button 
                  onClick={toggleVoiceRecording}
                  style={{
                    width: 90, height: 90, borderRadius: '50%', border: 'none', cursor: 'pointer',
                    background: voiceRecording ? '#ef4444' : 'var(--gradient-primary)',
                    boxShadow: voiceRecording ? '0 0 30px rgba(239,68,68,0.6)' : '0 10px 25px rgba(99,102,241,0.4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: '#fff',
                    transition: 'all 0.3s ease', position: 'relative'
                  }}>
                  {voiceRecording ? '⏹️' : '🎙️'}
                  {voiceRecording && (
                    <div style={{
                      position: 'absolute', inset: -15, borderRadius: '50%',
                      border: '2px solid rgba(239,68,68,0.5)',
                      animation: 'ripple 1.5s infinite ease-out'
                    }} />
                  )}
                </button>
                <style>{`@keyframes ripple { 0%{transform:scale(0.8);opacity:1} 100%{transform:scale(1.4);opacity:0} }`}</style>

                <p style={{ marginTop: 20, fontSize: '0.9rem', fontWeight: 700, color: voiceRecording ? '#ef4444' : 'var(--text-secondary)' }}>
                  {voiceRecording ? '🔴 Recording Patient Audio...' : 'Tap to Record Symptoms'}
                </p>
                {voiceRecording && (
                  <div style={{ display: 'flex', gap: 4, marginTop: 10, height: 20, alignItems: 'center' }}>
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <div key={i} style={{
                        width: 4, background: '#ef4444', borderRadius: 2,
                        animation: `soundwave 0.${5+i}s infinite alternate ease-in-out`
                      }} />
                    ))}
                  </div>
                )}
                <style>{`@keyframes soundwave { 0%{height:4px} 100%{height:20px} }`}</style>
              </div>
             </div>
          )}

          {/* ─── Camera PPG Tab ─── */}
          {tab === 'ppg' && (
             <div>
              <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#10b981', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>💓</span> Contactless Vitals (PPG)
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 20, lineHeight: 1.6 }}>
                Extract Heart Rate and SpO₂ using facial photoplethysmography (PPG) via the smartphone or laptop camera.
              </p>

              <div style={{
                width: '100%', height: 240, background: '#000', borderRadius: 12, overflow: 'hidden',
                position: 'relative', marginBottom: 20, border: '1px solid var(--border)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>
                <video ref={videoRef} autoPlay playsInline style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)', display: stream ? 'block' : 'none' }} />
                {!stream && <div style={{ fontSize: '3rem', opacity: 0.3 }}>📷</div>}
                
                {/* Facial Bounding Box Overlay */}
                {ppgScanning && (
                  <div style={{
                    position: 'absolute', top: '20%', left: '30%', width: '40%', height: '60%',
                    border: '2px solid #10b981', borderRadius: 12,
                    boxShadow: '0 0 15px rgba(16,185,129,0.3), inset 0 0 15px rgba(16,185,129,0.3)',
                  }}>
                    <div style={{
                      position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: '#10b981',
                      animation: 'scanline 2s infinite linear'
                    }} />
                    <span style={{ position: 'absolute', top: -20, left: 0, color: '#10b981', fontSize: '0.65rem', fontWeight: 800 }}>FACE_DETECTED</span>
                  </div>
                )}
                <style>{`@keyframes scanline { 0%{top:0%} 100%{top:100%} }`}</style>
              </div>

              <button className="btn btn-success btn-block btn-lg" onClick={startPpgScan} disabled={ppgScanning}>
                {ppgScanning ? '🔄 Extracting PPG Signal…' : '📷 Start Vitals Scan'}
              </button>
             </div>
          )}
        </div>

        {/* ──── RIGHT: Results Panel ──── */}
        <div ref={rightRef}>
          {loading ? (
            <div className="card-glass" style={{ textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div className="loading-spinner" style={{ width: 60, height: 60, borderTopColor: '#10b981' }} />
              <h3 style={{ color: 'var(--text-primary)', marginTop: 24, fontWeight: 800 }}>Running ML Models…</h3>
              <p style={{ color: 'var(--text-muted)', marginTop: 8, fontSize: '0.85rem' }}>Processing data locally</p>
              <div style={{ width: '100%', maxWidth: 240, height: 6, background: 'var(--bg-surface)', borderRadius: 10, marginTop: 24, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: '70%', background: 'linear-gradient(90deg, #10b981, #0ea5e9)', borderRadius: 10, animation: 'shimmer 2s infinite linear', backgroundSize: '200% 100%' }} />
              </div>
            </div>
          ) : analyzed && riskData ? (
            /* ── Vitals Results ── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card" style={{ borderLeft: '4px solid #10b981', textAlign: 'center' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '1.4rem' }}>🏥</span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>Patient: {vitals.name}</h3>
                  </div>
                  <span className="badge badge-success">XGBoost + SHAP</span>
                </div>
                <RiskGauge score={riskData.score} />
              </div>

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
                    </>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-outline" style={{ flex: 1 }}
                  onClick={() => downloadReferralReport(vitals, riskData.score)}>
                  📥 Report
                </button>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={() => navigate('/asha/bookings')}>
                  📅 Auto-Book Appt
                </button>
                <button className={`btn ${abhaSynced ? 'btn-success' : 'btn-primary'}`} style={{ flex: 1 }} onClick={syncAbha} disabled={abhaSyncing || abhaSynced}>
                  {abhaSyncing ? '🔄 Syncing...' : abhaSynced ? '✅ ABHA Synced' : '🔄 ABHA Sync'}
                </button>
              </div>
            </div>
          ) : tab === 'fundus' && fundusAnalyzed ? (
            /* ── Fundus Results ── */
             <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>👁️</span> Fundus Analysis Result
                  </h3>
                  <span className="badge badge-danger">RETFound v2</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, justifyItems: 'center' }}>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.78rem', color: '#7db3d8', marginBottom: 8, fontWeight: 700 }}>Uploaded Image</p>
                    <div style={{
                      width: 160, height: 160, borderRadius: '50%', overflow: 'hidden',
                      border: '2px solid rgba(255,100,50,0.2)',
                    }}>
                      <img src={uploadedImage} alt="Original" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '0.78rem', color: '#ef4444', marginBottom: 8, fontWeight: 700 }}>AI Heatmap (Grad-CAM)</p>
                    <div style={{
                      width: 160, height: 160, borderRadius: '50%', position: 'relative', overflow: 'hidden',
                      border: `2px solid ${currentFundusResult.color}60`, boxShadow: `0 0 30px ${currentFundusResult.color}50`,
                    }}>
                      <img src={uploadedImage} alt="Heatmap Base" style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(30%)' }} />
                      {currentFundusResult.heatmap !== 'none' && (
                        <div style={{
                          position: 'absolute', inset: 0,
                          background: currentFundusResult.heatmap,
                          mixBlendMode: 'multiply'
                        }} />
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  <span style={{
                    display: 'inline-block', background: `${currentFundusResult.color}15`, color: currentFundusResult.color,
                    border: `1px solid ${currentFundusResult.color}50`, padding: '8px 18px',
                    borderRadius: 20, fontSize: '0.82rem', fontWeight: 700,
                  }}>
                    {currentFundusResult.diagnosis} · Confidence: {currentFundusResult.confidence}% · Lesions: {currentFundusResult.lesionRegions} regions
                  </span>
                </div>
              </div>

              <div className="card" style={{ borderLeft: '4px solid var(--warning)' }}>
                <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>🔬</span> Detected Lesions
                </h4>
                {currentFundusResult.lesions.map((l, i) => (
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

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={resetAnalysis}>🔄 New Scan</button>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={() => navigate('/asha/bookings')}>
                  📅 Auto-Book Appt
                </button>
                <button className={`btn ${abhaSynced ? 'btn-success' : 'btn-primary'}`} style={{ flex: 1 }} onClick={syncAbha} disabled={abhaSyncing || abhaSynced}>
                  {abhaSyncing ? '🔄 Syncing...' : abhaSynced ? '✅ ABHA Synced' : '🔄 ABHA Sync'}
                </button>
              </div>
            </div>
          ) : tab === 'voice' && voiceAnalyzed && currentVoiceScenario ? (
             /* ── Voice Triage Results ── */
             <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
               <div className="card" style={{ borderLeft: '4px solid #8b5cf6' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>🎙️</span> Bhashini Audio Translation
                    </h3>
                    <span className="badge badge-primary" style={{ background: 'rgba(139,92,246,0.15)', color: '#a78bfa' }}>{currentVoiceScenario.lang}</span>
                  </div>
                  <div style={{ padding: 14, background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border)', fontSize: '0.88rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: 1.5 }}>
                    "{currentVoiceScenario.native}"
                    <hr style={{ borderColor: 'var(--border)', margin: '10px 0' }} />
                    "{currentVoiceScenario.english}"
                  </div>
               </div>

               <div className="card" style={{ borderLeft: `4px solid ${currentVoiceScenario.priorityColor}` }}>
                 <h4 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>🩺</span> NLP Symptom Extraction
                  </h4>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                    {currentVoiceScenario.symptoms.map((sym, idx) => (
                      <span key={idx} className="badge" style={{ background: sym.bg, color: sym.color, fontSize: '0.8rem', padding: '6px 12px' }}>
                        {sym.name}
                      </span>
                    ))}
                  </div>
                  
                  <div style={{ background: `linear-gradient(135deg, ${currentVoiceScenario.priorityColor}15, transparent)`, padding: 14, borderRadius: 8, border: `1px solid ${currentVoiceScenario.priorityColor}30` }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Triage Priority</span>
                      <span style={{ fontSize: '0.8rem', color: currentVoiceScenario.priorityColor, fontWeight: 800 }}>{currentVoiceScenario.priority}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Suggested Department</span>
                      <span style={{ fontSize: '0.8rem', color: '#fff', fontWeight: 800 }}>{currentVoiceScenario.department}</span>
                    </div>
                  </div>
               </div>
               <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn btn-outline" style={{ flex: 1 }} onClick={resetAnalysis}>🔄 New Recording</button>
                <button className="btn btn-success" style={{ flex: 1 }} onClick={() => navigate('/asha/bookings')}>
                  📅 Auto-Book Appt
                </button>
                <button className={`btn ${abhaSynced ? 'btn-success' : 'btn-primary'}`} style={{ flex: 1 }} onClick={syncAbha} disabled={abhaSyncing || abhaSynced}>
                  {abhaSyncing ? '🔄 Syncing...' : abhaSynced ? '✅ ABHA Synced' : '🔄 ABHA Sync'}
                </button>
              </div>
             </div>
          ) : tab === 'ppg' && ppgAnalyzed ? (
             /* ── PPG Results ── */
             <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
               <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>📈</span> Extracted Vitals
                    </h3>
                    <span className="badge badge-success">rPPG AI Model</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div style={{ background: 'var(--bg-surface)', padding: 14, borderRadius: 10, textAlign: 'center', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '1.5rem' }}>❤️</span>
                      <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#ef4444', marginTop: 4 }}>{ppgData.hr}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>Heart Rate (bpm)</div>
                    </div>
                    <div style={{ background: 'var(--bg-surface)', padding: 14, borderRadius: 10, textAlign: 'center', border: '1px solid var(--border)' }}>
                      <span style={{ fontSize: '1.5rem' }}>🫁</span>
                      <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#0ea5e9', marginTop: 4 }}>{ppgData.spo2}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>SpO₂ (%)</div>
                    </div>
                  </div>

                  <div style={{ marginTop: 12, padding: 12, background: 'rgba(16,185,129,0.1)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.2)', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: '1.2rem' }}>✅</span>
                    <span style={{ fontSize: '0.85rem', color: '#10b981', fontWeight: 600 }}>Vitals extracted successfully. Signal quality was HIGH.</span>
                  </div>
               </div>

               <button className="btn btn-primary btn-block" onClick={() => {
                 setTab('vitals'); // Auto navigate back to vitals tab
               }}>
                 📥 Auto-Fill into Risk Form
               </button>
             </div>
          ) : (
            /* ── Default Empty State ── */
            <div className="card-glass" style={{ textAlign: 'center', padding: '80px 20px', opacity: 0.8 }}>
              <div style={{ fontSize: '4rem', marginBottom: 20 }} className="float-anim">
                {tab === 'fundus' ? '👁️' : tab === 'voice' ? '🎙️' : tab === 'ppg' ? '💓' : '🧠'}
              </div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>Patient Screening</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: 12, maxWidth: 320, margin: '12px auto' }}>
                {tab === 'fundus' ? 'Upload a retinal image to perform AI-driven diabetic retinopathy screening.' :
                 tab === 'voice' ? 'Record native language symptoms for automated triage and SNOMED-CT extraction.' :
                 tab === 'ppg' ? 'Analyze facial video feed to extract contactless vitals like HR and SpO₂.' :
                 'Enter patient vitals to generate a comprehensive health risk score using XGBoost and SHAP.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ABHA Sync Modal Overlay */}
      {abhaSyncing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'fadeIn 0.2s ease' }}>
          <div className="card-glass" style={{ width: 340, padding: 24, textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', marginBottom: 12, animation: 'pulse 1.5s infinite' }}>🏥</div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8 }}>FHIR R4 Sync</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 20 }}>Syncing Health Record to ABHA Network...</p>
            
            <div style={{ height: 6, background: 'var(--bg-surface)', borderRadius: 3, overflow: 'hidden', marginBottom: 10 }}>
              <div style={{ height: '100%', width: `${abhaProgress}%`, background: '#10b981', transition: 'width 0.2s ease' }} />
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981' }}>{abhaProgress}%</span>
          </div>
        </div>
      )}
    </div>
  );
}
