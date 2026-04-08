import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  Plus, 
  Trash2, 
  Trash,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  PlusCircle,
  Loader2,
  RotateCcw,
  Edit3 as EditIcon,
  History as HistoryIcon,
  Eye
} from 'lucide-react';
import { companyService, CompanyCertificate, ExperienceRecord, PersonnelRecord, PersonnelCertification } from '../../../../infrastructure/services/company.service';

import './CompanyProfileView.css';

const CompanyProfileView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'certifications' | 'experience' | 'personnel'>('certifications');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<{
    certifications: CompanyCertificate[];
    experience: ExperienceRecord[];
    personnel: PersonnelRecord[];
  }>({ certifications: [], experience: [], personnel: [] });

  // Modals
  const [showCertModal, setShowCertModal] = useState(false);
  const [showPersModal, setShowPersModal] = useState(false);
  const [showExpModal, setShowExpModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [viewPerson, setViewPerson] = useState<PersonnelRecord | null>(null);

  // Form states
  const [newCert, setNewCert] = useState({ id: undefined as number | undefined, name: '', emission_date: '', expiration_date: '' });
  const [newPerson, setNewPerson] = useState<{ id?: number, dni: string, name: string, position: string, years_experience?: number, certs: PersonnelCertification[] }>({ dni: '', name: '', position: '', years_experience: 0, certs: [] });
  const [certEntry, setCertEntry] = useState<PersonnelCertification>({ name: '', type: '' as any, start_date: '', end_date: '', hours: 0 });


  const [newExp, setNewExp] = useState({ keyword: '', amount: 0, currency: 'PEN', originalKeyword: '' as string | undefined });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await companyService.getProfile();
      setProfile(data);
    } catch (e) {
      console.error('Error fetching profile', e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCert = async () => {
    try {
      setSaving(true);
      await companyService.upsertCertification(newCert);
      setShowCertModal(false);
      setNewCert({ id: undefined, name: '', emission_date: '', expiration_date: '' });
      fetchProfile();
    } catch (e) {
      alert('Error guardando certificación');
    } finally {
      setSaving(false);
    }
  };

  const openEditCertModal = (cert: CompanyCertificate) => {
    setNewCert({
      id: cert.id,
      name: cert.name,
      emission_date: cert.emission_date?.split('T')[0] || '',
      expiration_date: cert.expiration_date?.split('T')[0] || ''
    });
    setShowCertModal(true);
  };

  const handleDeleteCert = async (id: number) => {
    if (!window.confirm('¿Eliminar esta certificación?')) return;
    try {
      await companyService.deleteCertification(id);
      fetchProfile();
    } catch (e) {
      alert('Error eliminando');
    }
  };

  const openEditExpModal = (exp: ExperienceRecord) => {
    setNewExp({
      keyword: exp.keyword,
      amount: exp.amount,
      currency: exp.currency || 'PEN',
      originalKeyword: exp.keyword
    });
    setShowExpModal(true);
  };

  const handleAddExp = async () => {
    try {
      setSaving(true);
      await companyService.updateExperience({
        keyword: newExp.keyword,
        amount: newExp.amount,
        currency: newExp.currency,
        oldKeyword: newExp.originalKeyword
      });
      setShowExpModal(false);
      setNewExp({ keyword: '', amount: 0, currency: 'PEN', originalKeyword: undefined });
      fetchProfile();
    } catch (e) {
      alert('Error guardando experiencia');
    } finally {
      setSaving(false);
    }
  };

  const handleResetExp = async (kw: string) => {
    if (!confirm('¿Estás seguro de que deseas limpiar el monto de esta experiencia?')) return;
    try {
      await companyService.updateExperience({ keyword: kw, amount: 0, currency: 'PEN' });
      setProfile(prev => ({
        ...prev,
        experience: prev.experience.map(item => 
          item.keyword === kw ? { ...item, amount: 0, currency: 'PEN' } : item
        )
      }));
    } catch (e) {
      alert('Error limiando experiencia');
    }
  };

  const handleAddPerson = async () => {
    try {
      setSaving(true);
      await companyService.savePersonnel(newPerson);
      setShowPersModal(false);
      setNewPerson({ dni: '', name: '', position: '', years_experience: 0, certs: [] });
      setCertEntry({ name: '', type: '' as any, start_date: '', end_date: '', hours: 0 });


      fetchProfile();
    } catch (e) {
      alert('Error guardando personal');
    } finally {
      setSaving(false);
    }
  };

  const openEditPersonModal = (person: PersonnelRecord) => {
    // Sanear certificaciones heredadas (si el name es un JSON)
    const sanitizedCerts = (person.personnel_certifications || []).map(c => {
      if (typeof c.name === 'string' && c.name.startsWith('{')) {
        try {
          const parsed = JSON.parse(c.name);
          return {
            name: parsed.name || c.name,
            type: parsed.type || c.type || 'certificado',
            start_date: parsed.start_date || c.start_date || '',
            end_date: parsed.end_date || c.end_date || '',
            hours: parsed.hours || c.hours || 0
          };
        } catch (e) {
          return c;
        }
      }
      return c;
    });

    setNewPerson({
      id: person.id,
      dni: person.dni || '',
      name: person.name,
      position: person.position || '',
      years_experience: person.years_experience || 0,
      certs: sanitizedCerts
    });
    setShowPersModal(true);
  };



  const handleDeletePerson = async (id: number) => {
    if (!window.confirm('¿Eliminar a esta persona?')) return;
    try {
      await companyService.deletePersonnel(id);
      fetchProfile();
    } catch (e) {
      alert('Error eliminando');
    }
  };

  if (loading) {
    return <div className="loading-view"><Loader2 className="spinner" /> Cargando perfil de empresa...</div>;
  }

  return (
    <div className="company-profile-container">
      <div className="view-header">
        <p className="view-subtitle">Gestiona tus capacidades corporativas para el análisis automático de la IA.</p>
      </div>

      <div className="tabs-navigation">
        <button className={`tab-btn ${activeTab === 'certifications' ? 'active' : ''}`} onClick={() => setActiveTab('certifications')}>
          <ShieldCheck size={18} /> <span>Certificaciones</span>
        </button>
        <button className={`tab-btn ${activeTab === 'experience' ? 'active' : ''}`} onClick={() => setActiveTab('experience')}>
          <TrendingUp size={18} /> <span>Experiencia</span>
        </button>
        <button className={`tab-btn ${activeTab === 'personnel' ? 'active' : ''}`} onClick={() => setActiveTab('personnel')}>
          <Users size={18} /> <span>Personal Clave</span>
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'certifications' && (
          <div className="profile-card">
            <div className="card-header">
              <div>
                <h3>📜 Certificaciones de la Empresa</h3>
                <p>Lista tus ISOs y certificados oficiales para que la IA verifique tu cumplimiento.</p>
              </div>
              <button className="btn-primary" onClick={() => setShowCertModal(true)}><Plus size={18} /> Agregar</button>
            </div>

            {profile.certifications.length === 0 ? (
              <div className="empty-state">
                <ShieldCheck size={48} className="empty-state-icon" />
                <p>No tienes certificaciones registradas.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="profile-table">
                  <thead>
                    <tr>
                      <th>Certificación</th>
                      <th>Emisión</th>
                      <th>Vencimiento</th>
                      <th className="actions-column">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.certifications.map(cert => (
                      <tr key={cert.id}>
                        <td className="font-bold">{cert.name}</td>
                        <td>{cert.emission_date ? new Date(cert.emission_date).toLocaleDateString() : '---'}</td>
                        <td>{cert.expiration_date ? new Date(cert.expiration_date).toLocaleDateString() : '---'}</td>
                        <td className="actions-cell">
                          <div className="action-row-container">
                            <div className="table-actions-group">
                              <button className="action-btn edit" onClick={() => openEditCertModal(cert)} title="Editar"><EditIcon size={16} /></button>
                              <button className="action-btn delete" onClick={() => handleDeleteCert(cert.id!)} title="Eliminar"><Trash2 size={16} /></button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'experience' && (
          <div className="profile-card">
            <div className="section-header">
              <div className="header-info-row">
                <div className="header-info">
                  <HistoryIcon className="section-icon" size={24} />
                  <div className="header-text">
                    <h3>Experiencia por Palabra Clave</h3>
                    <p>Gestiona los montos acumulados por cada rubro detectado por el bot.</p>
                  </div>
                </div>
                <button className="btn-add-section" onClick={() => setShowExpModal(true)}>
                  <Plus size={18} /> <span>Agregar Rubro</span>
                </button>
              </div>
            </div>
            
            <div className="table-container">
              <table className="profile-table">
                <thead>
                  <tr>
                    <th>Rubro / Palabra Clave</th>
                    <th>Monto Acumulado</th>
                    <th>Moneda</th>
                    <th>Origen</th>
                    <th className="actions-column">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.experience.map(exp => (
                    <tr key={exp.keyword}>
                      <td className="col-keyword">
                        <div className="keyword-cell">
                          <span className="kw-txt">{exp.keyword}</span>
                        </div>
                      </td>
                      <td className="col-amount">
                        <span className="val-txt font-bold">
                          {(exp.amount || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                        </span>
                      </td>
                      <td className="col-currency">
                        <span className="currency-badge">{exp.currency || 'PEN'}</span>
                      </td>
                      <td>
                        {exp.is_from_bot ? (
                          <span className="source-badge bot">Bot AI</span>
                        ) : (
                          <span className="source-badge manual">Manual</span>
                        )}
                      </td>
                      <td className="actions-cell">
                        <div className="action-row-container">
                          <div className="table-actions-group">
                            <button className="action-btn edit" onClick={() => openEditExpModal(exp)} title="Editar">
                              <EditIcon size={16} />
                            </button>
                            <button className="action-btn delete" onClick={() => handleResetExp(exp.keyword)} title="Borrar">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {profile.experience.length === 0 && (
                <div className="empty-state">
                  <p>No hay rubros de experiencia configurados.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'personnel' && (
          <div className="profile-card">
            <div className="card-header">
              <div>
                <h3>👥 Personal de la Empresa</h3>
                <p>Gestiona tu catálogo de equipo clave y sus capacitaciones técnicas.</p>
              </div>
              <button className="btn-primary" onClick={() => setShowPersModal(true)}><Plus size={18} /> Agregar</button>
            </div>

            {profile.personnel.length === 0 ? (
              <div className="empty-state">
                <Users size={48} className="empty-state-icon" />
                <p>No tienes personal registrado.</p>
              </div>
            ) : (
              <div className="table-container">
                <table className="profile-table">
                  <thead>
                    <tr>
                      <th style={{ width: '120px' }}>DNI</th>
                      <th>Nombre Completo</th>
                      <th>Cargo</th>
                      <th style={{ width: '100px' }}>Experiencia</th>
                      <th style={{ width: '110px' }}>Certificados</th>
                      <th style={{ width: '100px' }}>Cursos</th>
                      <th className="actions-column">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profile.personnel.map(person => {
                      const certCount = person.personnel_certifications?.filter(c => c.type === 'certificado' || !c.type).length || 0;
                      const courseCount = person.personnel_certifications?.filter(c => c.type === 'curso').length || 0;

                      return (
                        <tr key={person.id}>
                          <td className="text-secondary">{person.dni || '---'}</td>
                          <td className="font-bold">{person.name}</td>
                          <td>{person.position || '---'}</td>
                          <td className="text-center font-bold" style={{ color: 'var(--secondary)' }}>
                            {person.years_experience || 0} {person.years_experience === 1 ? 'año' : 'años'}
                          </td>
                          <td className="text-center">
                            <span className={`label-tag certificate ${certCount === 0 ? 'opacity-30' : ''}`} style={{ fontSize: '0.85rem' }}>
                              📜 {certCount}
                            </span>
                          </td>
                          <td className="text-center">
                            <span className={`label-tag course ${courseCount === 0 ? 'opacity-30' : ''}`} style={{ fontSize: '0.85rem' }}>
                              🎓 {courseCount}
                            </span>
                          </td>


                        <td className="actions-cell">
                          <div className="action-row-container">
                            <div className="table-actions-group">
                              <button className="action-btn view" title="Ver Detalle" onClick={() => { setViewPerson(person); setShowViewModal(true); }}><Eye size={16} /></button>
                              <button className="action-btn edit" title="Editar" onClick={() => openEditPersonModal(person)}><EditIcon size={16} /></button>
                              <button className="action-btn delete" title="Eliminar" onClick={() => handleDeletePerson(person.id!)}><Trash2 size={16} /></button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* MODALS */}
      {showCertModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{newCert.id ? 'Editar Certificación' : 'Nueva Certificación'}</h2>
              <button className="close-btn" onClick={() => {
                setShowCertModal(false);
                setNewCert({ id: undefined, name: '', emission_date: '', expiration_date: '' });
              }}><X size={20} /></button>
            </div>
            <p className="modal-description">Registra los datos de la certificación para que la IA los reconozca al analizar documentos.</p>
            
            <div className="form-group">
              <label>Nombre de la Certificación (ej: ISO 9001:2015)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Nombre oficial..."
                value={newCert.name} 
                onChange={e => setNewCert({...newCert, name: e.target.value})}
              />
            </div>
            
            <div className="form-row">
              <div className="form-group" style={{ flex: 1 }}>
                <label>Fecha Emisión</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={newCert.emission_date} 
                  onChange={e => setNewCert({...newCert, emission_date: e.target.value})}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Fecha Vencimiento</label>
                <input 
                  type="date" 
                  className="form-input" 
                  value={newCert.expiration_date} 
                  onChange={e => setNewCert({...newCert, expiration_date: e.target.value})}
                />
              </div>
            </div>
            <button className="btn-submit" onClick={handleAddCert} disabled={saving || !newCert.name}>
                {saving ? 'Guardando...' : (newCert.id ? 'Guardar Cambios' : 'Registrar Certificación')}
            </button>
          </div>
        </div>
      )}

      {showPersModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{newPerson.id ? 'Editar Personal Clave' : 'Agregar Personal Clave'}</h2>
              <button className="close-btn" onClick={() => {
                setShowPersModal(false);
                setNewPerson({ dni: '', name: '', position: '', years_experience: 0, certs: [] });
              }}><X size={20} /></button>
            </div>
            <div className="form-row">
              <div className="form-group" style={{ width: '40%' }}>
                <label>DNI</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPerson.dni} 
                  onChange={e => setNewPerson({...newPerson, dni: e.target.value})}
                />
              </div>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Nombre Completo</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={newPerson.name} 
                  onChange={e => setNewPerson({...newPerson, name: e.target.value})}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Cargo / Especialidad</label>
              <input 
                type="text" 
                className="form-input" 
                value={newPerson.position} 
                onChange={e => setNewPerson({...newPerson, position: e.target.value})}
              />
            </div>
            <div className="form-group">
              <label>Años de Experiencia</label>
              <input 
                type="number" 
                className="form-input" 
                placeholder="0"
                min="0"
                value={newPerson.years_experience || ''} 
                onChange={e => setNewPerson({...newPerson, years_experience: parseInt(e.target.value) || 0})}

              />
            </div>
            <div className="form-group pb-4 border-b">
              <label className="font-bold text-primary mb-3 block">Capacitaciones y Documentos</label>
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="mb-4">
                  <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">1. Seleccione el Tipo</label>
                  <select 
                    className="form-input text-sm bg-white"
                    value={certEntry.type}
                    onChange={e => setCertEntry({...certEntry, type: e.target.value as any})}
                  >
                    <option value="">--- Selecciona un tipo ---</option>
                    <option value="certificado">📜 Certificado / Certificación</option>
                    <option value="curso">🎓 Curso / Capacitación</option>
                  </select>
                </div>

                {certEntry.type && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="mb-4">
                      <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">2. Datos del Documento</label>
                      <input 
                        type="text" 
                        className="form-input text-sm bg-white" 
                        placeholder={certEntry.type === 'certificado' ? "Ej: ISO 9001, PMP..." : "Ej: Curso de Excel Avanzado..."} 
                        value={certEntry.name}
                        onChange={e => setCertEntry({...certEntry, name: e.target.value})}
                      />
                    </div>

                    <div className="flex gap-3 items-end">
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">
                            {certEntry.type === 'certificado' ? 'Vigencia Desde' : 'Fecha Inicio'}
                          </label>
                          <input 
                            type="date" 
                            className="form-input text-sm bg-white" 
                            value={certEntry.start_date}
                            onChange={e => setCertEntry({...certEntry, start_date: e.target.value})}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">
                            {certEntry.type === 'certificado' ? 'Vigencia Hasta' : 'Fecha Fin'}
                          </label>
                          <input 
                            type="date" 
                            className="form-input text-sm bg-white" 
                            value={certEntry.end_date}
                            onChange={e => setCertEntry({...certEntry, end_date: e.target.value})}
                          />
                        </div>
                      </div>
                      
                      {certEntry.type === 'curso' && (
                        <div style={{ width: '90px' }}>
                          <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Horas</label>
                        <input 
                          type="number" 
                          className="form-input text-sm bg-white" 
                          placeholder="0"
                          min="0"
                          value={certEntry.hours || ''}
                          onChange={e => setCertEntry({...certEntry, hours: parseInt(e.target.value) || 0})}
                        />

                        </div>
                      )}

                      <button 
                        className="btn-add-tag h-[42px] px-3 flex items-center justify-center bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors" 
                        title="Agregar a la lista"
                        onClick={() => {
                          if (certEntry.name && certEntry.type) {
                            setNewPerson({...newPerson, certs: [...newPerson.certs, certEntry]});
                            setCertEntry({ name: '', type: '' as any, start_date: '', end_date: '', hours: 0 });
                          } else {
                            alert('Por favor, completa al menos el nombre del documento.');
                          }
                        }}
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="labels-cloud mt-4">
                {newPerson.certs.length > 0 ? (
                  newPerson.certs.map((c, i) => (
                    <span key={i} className={`label-tag ${c.type === 'curso' ? 'course' : 'certificate'}`} title={`${c.type === 'certificado' ? 'Certificado' : 'Curso'}: ${c.start_date} - ${c.end_date} ${c.hours ? `(${c.hours}h)` : ''}`}>
                      {c.type === 'curso' ? '🎓' : '📜'} {
                        (() => {
                           if (typeof c.name === 'string' && c.name.startsWith('{')) {
                             try { return JSON.parse(c.name).name || c.name; } catch(e) { return c.name; }
                           }
                           return c.name;
                        })()
                      }
                      <X size={12} className="ml-1 cursor-pointer hover:text-red-500" onClick={() => setNewPerson({...newPerson, certs: newPerson.certs.filter((_, idx) => idx !== i)})} />
                    </span>

                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No se han agregado documentos aún.</p>
                )}
              </div>
            </div>

            <button className="btn-submit" onClick={handleAddPerson} disabled={saving || !newPerson.name}>
              {saving ? 'Guardando...' : (newPerson.id ? 'Guardar Cambios' : 'Registrar Persona')}
            </button>
          </div>
        </div>
      )}

      {showExpModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{newExp.originalKeyword ? 'Editar Experiencia' : 'Nueva Experiencia Manual'}</h2>
              <button className="close-btn" onClick={() => {
                setShowExpModal(false);
                setNewExp({ keyword: '', amount: 0, currency: 'PEN', originalKeyword: undefined });
              }}><X size={20} /></button>
            </div>
            <p className="modal-description">
              {newExp.originalKeyword 
                ? 'Modifica los datos del rubro y monto acumulado.' 
                : 'Añade un rubro o palabra clave que el bot no haya detectado para registrar su experiencia.'}
            </p>
            
            <div className="form-group">
              <label>Palabra Clave / Rubro (ej: Mantenimiento Preventivo)</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="Escribe el nombre del rubro..."
                value={newExp.keyword} 
                onChange={e => setNewExp({...newExp, keyword: e.target.value})}
              />
            </div>
            
            <div className="form-row">
              <div className="form-group" style={{ flex: 1 }}>
                <label>Monto Facturado</label>
                <input 
                  type="number" 
                  className="form-input" 
                  value={newExp.amount} 
                  onChange={e => setNewExp({...newExp, amount: parseFloat(e.target.value) || 0})}
                />
              </div>
              <div className="form-group" style={{ width: '130px' }}>
                <label>Moneda</label>
                <select 
                  className="form-input"
                  value={newExp.currency}
                  onChange={e => setNewExp({...newExp, currency: e.target.value})}
                >
                  <option value="PEN">Soles (S/)</option>
                  <option value="USD">Dólares ($)</option>
                  <option value="EUR">Euros (€)</option>
                </select>
              </div>
            </div>
            
            <button className="btn-submit" onClick={handleAddExp} disabled={saving || !newExp.keyword}>
                {saving ? 'Guardando...' : (newExp.originalKeyword ? 'Guardar Cambios' : 'Registrar Rubro')}
            </button>
          </div>
        </div>
      )}

      {showViewModal && viewPerson && (
        <div className="modal-overlay">
          <div className="modal-content view-detail-modal" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <div className="header-profile">
                <div className="profile-avatar">
                  <Users size={32} />
                </div>
                <div>
                  <h2>Ficha de Personal Clave</h2>
                  <p className="text-secondary font-bold">{viewPerson.name}</p>
                </div>
              </div>
              <button className="close-btn" onClick={() => setShowViewModal(false)}><X size={20} /></button>
            </div>

            <div className="person-quick-info mt-4">
              <div className="info-box">
                <span className="info-label">DNI / ID</span>
                <span className="info-value">{viewPerson.dni || '---'}</span>
              </div>
              <div className="info-box">
                <span className="info-label">Cargo / Especialidad</span>
                <span className="info-value">{viewPerson.position || 'No especificado'}</span>
              </div>
              <div className="info-box">
                <span className="info-label">Experiencia</span>
                <span className="info-value">{viewPerson.years_experience || 0} años</span>
              </div>
            </div>

            <div className="detail-sections mt-6">
              <div className="detail-section">
                <h3 className="section-title"><ShieldCheck size={18} /> Certificaciones y Acreditaciones ({
                  viewPerson.personnel_certifications?.filter(c => {
                    let type = c.type;
                    if (typeof c.name === 'string' && c.name.startsWith('{')) {
                      try { type = JSON.parse(c.name).type || type; } catch(e) {}
                    }
                    return type === 'certificado' || !type;
                  }).length || 0
                })</h3>
                <div className="detail-items">
                  {viewPerson.personnel_certifications?.filter(c => {
                    let type = c.type;
                    if (typeof c.name === 'string' && c.name.startsWith('{')) {
                      try { type = JSON.parse(c.name).type || type; } catch(e) {}
                    }
                    return type === 'certificado' || !type;
                  }).length ? (
                    viewPerson.personnel_certifications?.filter(c => {
                      let type = c.type;
                      if (typeof c.name === 'string' && c.name.startsWith('{')) {
                        try { type = JSON.parse(c.name).type || type; } catch(e) {}
                      }
                      return type === 'certificado' || !type;
                    }).map((c, i) => (
                      <div key={i} className="detail-item-card">
                        <div className="item-main">
                          <span className="item-icon">📜</span>
                          <span className="item-name">
                            {(() => {
                              if (typeof c.name === 'string' && c.name.startsWith('{')) {
                                try { return JSON.parse(c.name).name || c.name; } catch(e) { return c.name; }
                              }
                              return c.name;
                            })()}
                          </span>
                        </div>
                        <div className="item-meta">
                          {(() => {
                            let sd = c.start_date, ed = c.end_date;
                            if (typeof c.name === 'string' && c.name.startsWith('{')) {
                              try { 
                                const p = JSON.parse(c.name); 
                                sd = p.start_date || sd; 
                                ed = p.end_date || ed;
                              } catch(e) {}
                            }
                            return sd && ed ? <span className="item-dates">📅 Vigencia: {sd} al {ed}</span> : null;
                          })()}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-items">Sin certificaciones registradas.</p>
                  )}
                </div>
              </div>

              <div className="detail-section mt-6">
                <h3 className="section-title"><TrendingUp size={18} /> Formación Técnica y Cursos ({
                  viewPerson.personnel_certifications?.filter(c => {
                    let type = c.type;
                    if (typeof c.name === 'string' && c.name.startsWith('{')) {
                      try { type = JSON.parse(c.name).type || type; } catch(e) {}
                    }
                    return type === 'curso';
                  }).length || 0
                })</h3>
                <div className="detail-items">
                  {viewPerson.personnel_certifications?.filter(c => {
                    let type = c.type;
                    if (typeof c.name === 'string' && c.name.startsWith('{')) {
                      try { type = JSON.parse(c.name).type || type; } catch(e) {}
                    }
                    return type === 'curso';
                  }).length ? (
                    viewPerson.personnel_certifications?.filter(c => {
                      let type = c.type;
                      if (typeof c.name === 'string' && c.name.startsWith('{')) {
                        try { type = JSON.parse(c.name).type || type; } catch(e) {}
                      }
                      return type === 'curso';
                    }).map((c, i) => (
                      <div key={i} className="detail-item-card course-item">
                        <div className="item-main">
                          <span className="item-icon">🎓</span>
                          {(() => {
                            let sd = c.start_date, ed = c.end_date, h = c.hours || 0;
                            let nameText = c.name;
                            
                            if (typeof c.name === 'string' && c.name.startsWith('{')) {
                              try { 
                                const p = JSON.parse(c.name); 
                                nameText = p.name || c.name;
                                sd = p.start_date || sd; 
                                ed = p.end_date || ed;
                                h = p.hours || h;
                              } catch(e) {}
                            }
                            return (
                              <>
                                <span className="item-name">{nameText}</span>
                                {h > 0 && <span className="item-badge-hours">{h}h</span>}
                              </>
                            );
                          })()}

                        </div>
                        <div className="item-meta">
                          {(() => {
                            let sd = c.start_date, ed = c.end_date;
                            if (typeof c.name === 'string' && c.name.startsWith('{')) {
                              try { 
                                const p = JSON.parse(c.name); 
                                sd = p.start_date || sd; 
                                ed = p.end_date || ed;
                              } catch(e) {}
                            }
                            return sd && ed ? <span className="item-dates">📅 Periodo: {sd} al {ed}</span> : null;
                          })()}
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-items">Sin cursos registrados.</p>
                  )}
                </div>
              </div>
            </div>
            
            <div className="modal-footer" style={{ 
              marginTop: '40px', 
              display: 'flex', 
              justifyContent: 'center', 
              paddingBottom: '24px' 
            }}>
               <button 
                 className="btn-secondary" 
                 style={{ padding: '0.75rem 3rem' }} 
                 onClick={() => {
                   setShowViewModal(false);
                   setViewPerson(null);
                 }}
               >
                 Cerrar
               </button>
            </div>


          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyProfileView;
