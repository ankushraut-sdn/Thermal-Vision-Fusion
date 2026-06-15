import React, { useState, useRef } from 'react';
import './index.css';

export default function App() {
  const [rgbFile, setRgbFile] = useState(null);
  const [thermalFile, setThermalFile] = useState(null);
  const [rgbPreview, setRgbPreview] = useState(null);
  const [thermalPreview, setThermalPreview] = useState(null);
  
  const [alpha, setAlpha] = useState(0.5);
  const [colormap, setColormap] = useState("JET");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const rgbInputRef = useRef(null);
  const thermalInputRef = useRef(null);

  const handleRgbSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setRgbFile(file);
      setRgbPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleThermalSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setThermalFile(file);
      setThermalPreview(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleFuse = async () => {
    setLoading(true);
    setResult(null);
    const formData = new FormData();
    if (rgbFile) formData.append('rgb_image', rgbFile);
    if (thermalFile) formData.append('thermal_image', thermalFile);
    formData.append('blend_alpha', alpha);
    formData.append('color_map', colormap);

    try {
      const response = await fetch('/api/v1/audit/run', {
        method: 'POST',
        body: formData
      });
      const data = await response.json();
      if (data.success) {
        setResult(data);
      } else {
        alert("Fusion failed: " + data.error);
      }
    } catch (e) {
      alert("Error linking to server: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="box" style={{ maxWidth: '1000px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 className="title" style={{ background: 'linear-gradient(135deg, #ff7e5f, #feb47b)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Thermal-Vision Fusion
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          Align multi-spectral feeds and overlay thermal heatmap parameters onto visual camera feeds.
        </p>
      </div>

      <div className="panel">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '30px' }}>
          {/* Controls Panel */}
          <div>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
              📡 Input Feeds & Params
            </h3>

            {/* RGB File Drop */}
            <div style={{ marginBottom: '15px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Visual (RGB) Input</span>
              <div 
                onClick={() => rgbInputRef.current.click()}
                style={{
                  border: '1px dashed var(--border-color)',
                  borderRadius: '8px',
                  padding: '15px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: rgbPreview ? 'rgba(255,255,255,0.02)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  height: '70px'
                }}
              >
                <input ref={rgbInputRef} type="file" accept="image/*" onChange={handleRgbSelect} style={{ display: 'none' }} />
                {rgbPreview ? (
                  <img src={rgbPreview} style={{ height: '40px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }} alt="RGB Preview" />
                ) : (
                  <span style={{ fontSize: '1.5rem' }}>📷</span>
                )}
                <span style={{ fontSize: '0.9rem', color: rgbPreview ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {rgbFile ? rgbFile.name : "Select RGB frame..."}
                </span>
              </div>
            </div>

            {/* Thermal File Drop */}
            <div style={{ marginBottom: '25px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px', fontWeight: 'bold' }}>Thermal (Infrared) Input</span>
              <div 
                onClick={() => thermalInputRef.current.click()}
                style={{
                  border: '1px dashed var(--border-color)',
                  borderRadius: '8px',
                  padding: '15px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: thermalPreview ? 'rgba(255,255,255,0.02)' : 'transparent',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  height: '70px'
                }}
              >
                <input ref={thermalInputRef} type="file" accept="image/*" onChange={handleThermalSelect} style={{ display: 'none' }} />
                {thermalPreview ? (
                  <img src={thermalPreview} style={{ height: '40px', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)' }} alt="Thermal Preview" />
                ) : (
                  <span style={{ fontSize: '1.5rem' }}>🔥</span>
                )}
                <span style={{ fontSize: '0.9rem', color: thermalPreview ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                  {thermalFile ? thermalFile.name : "Select thermal frame..."}
                </span>
              </div>
            </div>

            {/* Sliders & Colormaps */}
            <div style={{ marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Blend Intensity (Alpha)</span>
                <strong>{(alpha * 100).toFixed(0)}%</strong>
              </div>
              <input 
                type="range" 
                min="0" 
                max="1" 
                step="0.05" 
                value={alpha} 
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                style={{ width: '100%', accentColor: '#ff7e5f', cursor: 'pointer' }}
              />
            </div>

            <div style={{ marginBottom: '25px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>Colormap Preset</label>
              <select 
                value={colormap} 
                onChange={(e) => setColormap(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: 'rgba(0,0,0,0.3)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  color: 'var(--text-primary)',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="JET" style={{ background: '#111' }}>JET (Cyan-Yellow-Red)</option>
                <option value="HOT" style={{ background: '#111' }}>HOT (Black-Red-White)</option>
                <option value="INFERNO" style={{ background: '#111' }}>INFERNO (Purple-Orange-Yellow)</option>
                <option value="BONE" style={{ background: '#111' }}>BONE (Grayscale Thermal)</option>
              </select>
            </div>

            <button className="btn" onClick={handleFuse} disabled={loading} style={{ background: 'linear-gradient(135deg, #ff7e5f, #feb47b)', color: '#fff', fontSize: '1rem', fontWeight: 'bold' }}>
              {loading ? 'Fusing spectral frames...' : 'Fuse Multispectral Frames →'}
            </button>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', textAlign: 'center', marginTop: '10px' }}>
              💡 No files? Click fuse to run using high-fidelity synthetic room patterns instantly!
            </p>
          </div>

          {/* Outputs & Telemetry Panel */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '10px' }}>
              📺 Spectral Fusion Output
            </h3>

            <div style={{
              flex: 1,
              background: 'rgba(0,0,0,0.2)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              padding: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '260px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {loading ? (
                <div className="spinner"></div>
              ) : result ? (
                <img 
                  src={result.fused_image_base64} 
                  style={{ maxWidth: '100%', maxHeight: '350px', borderRadius: '4px', objectFit: 'contain', border: '1px solid rgba(255,255,255,0.1)' }} 
                  alt="Fused Output" 
                />
              ) : (
                <div style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem', fontStyle: 'italic', padding: '20px' }}>
                  Fused frame feed is offline. Configure inputs and run to process.
                </div>
              )}
            </div>

            {result && (
              <div style={{ marginTop: '20px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px', padding: '15px' }}>
                <h4 style={{ color: '#ff7e5f', fontSize: '0.85rem', textTransform: 'uppercase', marginBottom: '12px', letterSpacing: '0.05em' }}>📊 Computer Vision Telemetry</h4>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.85rem' }}>
                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Keypoint Alignments</div>
                    <strong style={{ fontSize: '1.1rem', color: '#feb47b' }}>{result.telemetry.registered_keypoints}</strong>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Homography Matrix Det</div>
                    <strong style={{ fontSize: '1.1rem', color: '#feb47b' }}>{result.telemetry.homography_matrix_determinant}</strong>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Blending Entropy</div>
                    <strong style={{ fontSize: '1.1rem', color: '#feb47b' }}>{result.telemetry.blending_entropy}</strong>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '6px' }}>
                    <div style={{ color: 'var(--text-secondary)' }}>Pipeline Engine</div>
                    <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{result.telemetry.fusion_method}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}