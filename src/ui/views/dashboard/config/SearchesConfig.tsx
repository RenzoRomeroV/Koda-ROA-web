import React, { useState, useEffect } from 'react';
import { 
  Tag, 
  MapPin, 
  Clock, 
  Save, 
  Plus, 
  X,
  Globe,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Settings2,
  Package
} from 'lucide-react';
import { authService } from '../../../../infrastructure/services/auth.service';
import './SearchesConfig.css';

const ALL_SERVICES = [
  { id: '1', name: 'Seace8uit', icon: '1️⃣', needs: ['regions', 'objects'] },
  { id: '2', name: 'Seace', icon: '2️⃣', needs: ['objects'] },
  { id: '3', name: 'Poder judicial', icon: '3️⃣', needs: [] },
  { id: '4', name: 'Convocatoria de trabajo gob Pe', icon: '4️⃣', needs: ['regions'] },
  { id: '5', name: 'MIDAGRI', icon: '5️⃣', needs: [] },
  { id: '6', name: 'GICA', icon: '6️⃣', needs: [] },
  { id: '7', name: 'Portal JNE', icon: '7️⃣', needs: [] },
  { id: '8', name: 'SUNARP', icon: '8️⃣', needs: [] },
  { id: '9', name: 'LIMA-MUNICIPALIDAD', icon: '9️⃣', needs: ['regions'] },
  { id: '10', name: 'Contrataciones PNSU gob pe', icon: '10️⃣', needs: ['objects'] },
  { id: '11', name: 'Peru-Compras', icon: '11️⃣', needs: ['items'] },
];

const SearchesConfig: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [step, setStep] = useState(1);
  const [pages, setPages] = useState<string[]>([]);
  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [executionTimes, setExecutionTimes] = useState<string[]>(['08:00']);
  const [regions, setRegions] = useState<string[]>([]);
  const [contractObjects, setContractObjects] = useState<string[]>([]);
  const [itemType, setItemType] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{type: 'success'|'error', text: string} | null>(null);

  useEffect(() => { loadConfig(); }, []);

  const loadConfig = async () => {
    try {
      setLoading(true);
      const data = await authService.getConfig();
      if (data && data.id) {
        setPages(data.pages || []);
        setKeywords(data.keywords || []);
        setExecutionTimes(data.execution_times || ['08:00']);
        setRegions(data.regions || []);
        setContractObjects(data.contract_objects || []);
        setItemType(data.item_type || []);
        setIsEditing(false);
      } else {
        setIsEditing(true);
      }
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await authService.updateConfig({
        pages, keywords, execution_times: executionTimes, regions, contract_objects: contractObjects, item_type: itemType, status: 'active'
      });
      setMessage({ type: 'success', text: '¡Configuración sincronizada con el Bot!' });
      setTimeout(() => {
        setIsEditing(false);
        setStep(1);
        setMessage(null);
      }, 1500);
    } catch (e) { setMessage({ type: 'error', text: 'Error al guardar.' }); }
    finally { setSaving(false); }
  };

  if (loading) return <div className="loading-wiz">Preparando consola...</div>;

  const needsRegions = pages.some(p => ALL_SERVICES.find(s => s.id === p)?.needs.includes('regions'));
  const needsObjects = pages.some(p => ALL_SERVICES.find(s => s.id === p)?.needs.includes('objects'));
  const needsItems = pages.some(p => ALL_SERVICES.find(s => s.id === p)?.needs.includes('items'));

  if (!isEditing) {
    return (
      <div className="summary-view animate-in">
        <div className="summary-header">
          <div>
            <h1>Tu Configuración Actual</h1>
            <p>Así es como el bot está trabajando para ti en este momento.</p>
          </div>
          <button className="btn-edit-mode" onClick={() => { setStep(1); setIsEditing(true); }}>
            <Settings2 size={18} /> Configuración Completa
          </button>
        </div>

        <div className="summary-grid">
          <div className="summary-card full relative-card">
            <div className="card-lbl"><Globe size={14}/> Páginas seleccionadas</div>
            <button className="edit-shortcut" onClick={() => { setStep(1); setIsEditing(true); }}><Plus size={14}/></button>
            <div className="active-services-list">
              {pages.length > 0 ? (
                pages.map(pid => {
                  const s = ALL_SERVICES.find(x => x.id === pid);
                  return s ? <span key={pid} className="service-badge">{s.icon} {s.name}</span> : null;
                })
              ) : <p className="empty-txt">No tienes servicios activos.</p>}
            </div>
          </div>

          <div className="summary-card relative-card">
            <div className="card-lbl"><Tag size={14}/> Palabras clave</div>
            <button className="edit-shortcut" onClick={() => { setStep(2); setIsEditing(true); }}><Plus size={14}/></button>
            <div className="summary-tags">
              {keywords.map(k => <span key={k} className="value-tag">{k}</span>)}
            </div>
          </div>

          <div className="summary-card relative-card">
            <div className="card-lbl"><Clock size={14}/> Horarios</div>
            <button className="edit-shortcut" onClick={() => { setStep(2); setIsEditing(true); }}><Plus size={14}/></button>
            <div className="summary-tags">
              {executionTimes.map(t => <span key={t} className="value-tag dark">{t}</span>)}
            </div>
          </div>

          {(regions.length > 0 || contractObjects.length > 0 || itemType.length > 0) && (
            <div className="summary-card full relative-card">
              <div className="card-lbl"><Briefcase size={14}/> Filtros Avanzados</div>
              <button className="edit-shortcut" onClick={() => { setStep(3); setIsEditing(true); }}><Plus size={14}/></button>
              <div className="advanced-summary">
                {regions.length > 0 && <div><strong>Regiones:</strong> {regions.join(', ')}</div>}
                {contractObjects.length > 0 && <div><strong>Objetos:</strong> {contractObjects.map(o => ['Bienes','Servicios','Obras','Consultoría'][Number(o)-1]).join(', ')}</div>}
                {itemType.length > 0 && <div><strong>Tipos (Peru-Compras):</strong> {itemType.join(', ')}</div>}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="wizard-container">
      <div className="wizard-progress">
        <div className={`step-dot ${step >= 1 ? 'active' : ''} clickable`} onClick={() => setStep(1)}>1</div>
        <div className={`step-line ${step >= 2 ? 'active' : ''}`}></div>
        <div className={`step-dot ${step >= 2 ? 'active' : ''} ${pages.length > 0 ? 'clickable' : ''}`} onClick={() => pages.length > 0 && setStep(2)}>2</div>
        <div className={`step-line ${step >= 3 ? 'active' : ''}`}></div>
        <div className={`step-dot ${step >= 3 ? 'active' : ''} ${pages.length > 0 ? 'clickable' : ''}`} onClick={() => pages.length > 0 && setStep(3)}>3</div>
      </div>
      
      <div className="wizard-card">
        {step === 1 && (
          <div className="step-content animate-in">
            <div className="step-header">
              <Globe className="step-icon" size={32} />
              <h2>¿Qué páginas quieres monitorear?</h2>
              <p>Selecciona las fuentes donde el bot buscará oportunidades para ti.</p>
            </div>
            <div className="services-grid">
              {ALL_SERVICES.map(s => (
                <div 
                  key={s.id} 
                  className={`service-card ${pages.includes(s.id) ? 'active' : ''}`}
                  onClick={() => setPages(prev => prev.includes(s.id) ? prev.filter(x => x !== s.id) : [...prev, s.id])}
                >
                  <div className="service-emoji">{s.icon}</div>
                  <div className="service-name">{s.name}</div>
                  <div className="check-mark">{pages.includes(s.id) && <CheckCircle2 size={16}/>}</div>
                </div>
              ))}
            </div>
            <div className="step-footer split">
              <button className="btn-back" onClick={() => setIsEditing(false)}>Cancelar</button>
              <button className="btn-next" disabled={!pages.length} onClick={() => setStep(2)}>
                Continuar <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="step-content animate-in">
            <div className="step-header">
              <Settings2 className="step-icon" size={32} />
              <h2>Filtros Generales</h2>
              <p>Define tus intereses y en qué momento quieres recibir las alertas.</p>
            </div>
            <div className="filters-layout">
              <div className="filter-group">
                <label><Tag size={16}/> Tus palabras clave</label>
                <div className="mini-input">
                  <input type="text" value={newKeyword} onChange={e => setNewKeyword(e.target.value)} placeholder="Ej: seguridad..." />
                  <button onClick={() => { if(newKeyword){ setKeywords([...keywords, newKeyword.toLowerCase()]); setNewKeyword(''); } }}><Plus size={18}/></button>
                </div>
                <div className="tags-list">
                  {keywords.map(k => <span key={k} className="wiz-tag">{k} <X size={12} onClick={() => setKeywords(keywords.filter(x => x !== k))}/></span>)}
                </div>
              </div>
              <div className="filter-group">
                <label><Clock size={16}/> Horarios</label>
                <input type="time" className="wiz-time" onBlur={(e) => { if(e.target.value && !executionTimes.includes(e.target.value)) setExecutionTimes([...executionTimes, e.target.value]) }} />
                <div className="tags-list">
                  {executionTimes.map(t => <span key={t} className="wiz-tag time">{t} <X size={12} onClick={() => setExecutionTimes(executionTimes.filter(x => x !== t))}/></span>)}
                </div>
              </div>
            </div>
            <div className="step-footer split">
              <button className="btn-back" onClick={() => setStep(1)}><ChevronLeft size={18}/> Atrás</button>
              <button className="btn-next" onClick={() => setStep(3)}> 
                Continuar <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="step-content animate-in">
            <div className="step-header">
              <CheckCircle2 className="step-icon success" size={32} />
              <h2>Personalización y Envío</h2>
              <p>Ajusta los detalles finales para activar el bot.</p>
            </div>
            <div className="specifics-list">
              {needsObjects && (
                <div className="wiz-subcard">
                  <h4><Briefcase size={16}/> Objeto de Contratación</h4>
                  <div className="pills-grid">
                    {['Bienes', 'Servicios', 'Obras', 'Consultoría de Obra'].map((n, i) => (
                      <label key={i} className={`wiz-pill ${contractObjects.includes(String(i+1)) ? 'active' : ''}`}>
                        <input type="checkbox" checked={contractObjects.includes(String(i+1))} onChange={() => setContractObjects(prev => prev.includes(String(i+1)) ? prev.filter(x => x !== String(i+1)) : [...prev, String(i+1)])} /> {n}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {needsItems && (
                <div className="wiz-subcard">
                  <h4><Package size={16}/> Tipo de Ítem (Peru-Compras)</h4>
                  <div className="pills-grid">
                    {['Catálogo Electrónico', 'Convenio Marco', 'Directa'].map(n => (
                      <label key={n} className={`wiz-pill ${itemType.includes(n) ? 'active' : ''}`}>
                        <input type="checkbox" checked={itemType.includes(n)} onChange={() => setItemType(prev => prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n])} /> {n}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              {needsRegions && (
                <div className="wiz-subcard">
                  <h4><MapPin size={16}/> Regiones</h4>
                  <div className="regions-wiz">
                    {['LIMA', 'CALLAO', 'AREQUIPA', 'CUSCO', 'PIURA', 'LA LIBERTAD', 'PUNO', 'ANCASH'].map(r => (
                      <button key={r} className={`wiz-reg ${regions.includes(r) ? 'active' : ''}`} onClick={() => setRegions(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r])}>{r}</button>
                    ))}
                  </div>
                </div>
              )}
              {message && <div className={`wiz-alert ${message.type}`}>{message.text}</div>}
            </div>
            <div className="step-footer split">
              <button className="btn-back" onClick={() => setStep(2)}><ChevronLeft size={18}/> Atrás</button>
              <button className="btn-save-wiz" onClick={handleSave} disabled={saving}>
                <Save size={18} /> {saving ? 'Guardando...' : 'Guardar y Activar Bot'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchesConfig;
