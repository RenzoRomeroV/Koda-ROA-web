import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ExternalLink, 
  Download, 
  Eye, 
  MoreVertical,
  Calendar,
  Building2,
  Tag,
  Gavel,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  FileText,
  Sparkles,
  Upload,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Trophy
} from 'lucide-react';
import { opportunityService } from '../../../../infrastructure/services/opportunity.service';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import './OpportunitiesView.css';

// ES locale for rsuite (optional but recommended)
const esES = {
  sunday: 'Do',
  monday: 'Lu',
  tuesday: 'Ma',
  wednesday: 'Mi',
  thursday: 'Ju',
  friday: 'Vi',
  saturday: 'Sá',
  ok: 'Aceptar',
  today: 'Hoy',
  yesterday: 'Ayer',
  last7Days: 'Últimos 7 días'
};

interface Opportunity {
  id: number;
  codigo: string;
  titulo?: string;
  entidad: string;
  zonaRegistral?: string;    // New for SUNARP
  descripcion: string;
  sourcePage: string;
  linkDetalle: string;
  linkDescarga: string;
  status: string;
  fechaPublicacion: string;
  fechaInicioEtapa?: string;
  fechaFinEtapa?: string;
  fechaVencimiento?: string; // New for SUNARP
  plazoTotal?: string;       // New for SUNARP
  falta?: string;            // New for SUNARP
  ht?: string;               // New for PNSU
  contacto?: string;         // New for PNSU
  // Fields for Peru Compras (Source 11)
  requerimiento?: string;
  contratacion?: string;
  estrategia?: string;
  financiamiento?: string;
  proforma?: string;
  emision?: string;
  limite?: string;
  ruc?: string;
  // Modal Fields (Source 11)
  producto?: string;
  fichaProducto?: string;
  direccion?: string;
  inicioEntrega?: string;
  finEntrega?: string;
  cantidad?: string;
  precioUnitario?: string;
  igv?: string;
  subTotal?: string;
  db_created_at: string;
  result_id?: number | string;
  complianceReport?: any;
}

const OpportunitiesView: React.FC = () => {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const getLocalDate = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  };

  const [filters, setFilters] = useState({
    sourcePage: selectedSource || '',
    status: '',
    date: getLocalDate(),
    search: ''
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  // Modal state for Peru Compras Details
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [activeDetails, setActiveDetails] = useState<Opportunity | null>(null);

  // AI Summary State
  const [showAIModal, setShowAIModal] = useState(false);
  const [aiSummaries, setAiSummaries] = useState<Record<string | number, string>>(() => {
    try {
      const cached = localStorage.getItem('koda_ai_summaries');
      return cached ? JSON.parse(cached) : {};
    } catch (e) {
      return {};
    }
  });
  
  // Persist summaries to cache
  useEffect(() => {
    try {
      localStorage.setItem('koda_ai_summaries', JSON.stringify(aiSummaries));
    } catch (e) {
      console.error('Error saving cache', e);
    }
  }, [aiSummaries]);

  const [loadingSummaryId, setLoadingSummaryId] = useState<number | string | null>(null);
  const [activeAISummary, setActiveAISummary] = useState<{ 
    id: number | string, 
    title: string, 
    summary: string,
    complianceReport?: any 
  } | null>(null);

  // File Upload State
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFileForUpload, setSelectedFileForUpload] = useState<File | null>(null);
  const [activeUploadOp, setActiveUploadOp] = useState<Opportunity | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const sources = [
    { id: '1', name: 'SEACE 8 UIT', description: 'Órdenes de compra menores a 8 UIT.', icon: <Tag size={32} />, color: '#0ea5e9' },
    { id: '2', name: 'SEACE (General)', description: 'Licitaciones y procesos de selección generales.', icon: <Gavel size={32} />, color: '#8b5cf6' },
    { id: '3', name: 'Poder Judicial', description: 'Convocatorias y procesos del Poder Judicial.', icon: <Building2 size={32} />, color: '#10b981' },
    { id: '4', name: 'Convocatoria de trabajo gob Pe', description: 'Oportunidades laborales en instituciones del Estado.', icon: <Search size={32} />, color: '#ef4444' },
    { id: '5', name: 'MIDAGRI', description: 'Convocatorias para locadores de servicios (Menor a 8 UIT).', icon: <Tag size={32} />, color: '#16a34a' },
    { id: '6', name: 'GICA', description: 'Portal de Gestión Integral de la Calidad Ambiental.', icon: <Gavel size={32} />, color: '#6366f1' },
    { id: '7', name: 'Portal JNE', description: 'Requerimientos de bienes y servicios del Jurado Nacional de Elecciones.', icon: <Gavel size={32} />, color: '#1e293b' },
    { id: '8', name: 'SUNARP', description: 'Convocatorias de bienes y servicios (8 UIT) de la SUNARP.', icon: <Building2 size={32} />, color: '#ca8a04' },
    { id: '9', name: 'LIMA-MUNICIPALIDAD', description: 'Portal de adquisiciones de la Municipalidad de Lima.', icon: <Search size={32} />, color: '#3b82f6' },
    { id: '10', name: 'Contrataciones PNSU gob pe', description: 'Oportunidades del Programa Nacional de Saneamiento Urbano.', icon: <Building2 size={32} />, color: '#0ea5e9' }, // New Source 10
    { id: '11', name: 'Perú Compras', description: 'Acuerdos marco y catálogos electrónicos.', icon: <Building2 size={32} />, color: '#f59e0b' },
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: debouncedSearch }));
    }, 500);

    return () => clearTimeout(timer);
  }, [debouncedSearch]);

  useEffect(() => {
    if (selectedSource) {
      const controller = new AbortController();
      fetchData(controller.signal);
      return () => controller.abort();
    }
  }, [filters, selectedSource]);

  useEffect(() => {
    setCurrentPage(1);
  }, [filters, selectedSource, pageSize]);

  const fetchData = async (signal?: AbortSignal) => {
    try {
      setLoading(true);
      const data = await opportunityService.getOpportunities({ 
        ...filters,
        sourcePage: selectedSource || '' 
      }, signal);
      setOpportunities(data);
    } catch (error: any) {
      if (error.name === 'CanceledError' || error.name === 'AbortError') return;
      console.error('Error fetching opportunities:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalResults = opportunities.length;
  const totalPages = Math.ceil(totalResults / pageSize);
  const paginatedOpportunities = opportunities.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const handleSourceSelect = (sourceId: string) => {
    setSelectedSource(sourceId);
    setFilters(prev => ({ 
      ...prev, 
      sourcePage: sourceId,
      date: getLocalDate() 
    }));
  };

  const handleBack = () => {
    setSelectedSource(null);
    setOpportunities([]);
  };

  const handleClearFilters = () => {
    setFilters({
      sourcePage: selectedSource || '',
      status: '',
      date: getLocalDate(),
      search: ''
    });
    setDebouncedSearch('');
  };

  // Helper: check if a download link is a PDF (or a Google Drive PDF)
  const isPdfLink = (op: Opportunity): boolean => {
    const link = (op.linkDescarga || (op as any).link || '').toLowerCase();
    if (!link || link === 'no disponible') return false;
    // Direct PDF links
    if (link.endsWith('.pdf') || link.includes('.pdf?') || link.includes('/pdf')) return true;
    // Google Drive links (PNSU stores PDFs on Drive)
    if (link.includes('drive.google.com')) return true;
    // Supabase Storage links (manual uploads)
    if (link.includes('supabase.co/storage')) return true;
    return false;
  };

  const getFileExtension = (op: Opportunity): string => {
    const link = (op.linkDescarga || (op as any).link || '').toLowerCase();
    if (!link || link === 'no disponible') return '';
    const match = link.match(/\.([a-z0-9]+)(?:[\?#]|$)/i);
    return match ? `.${match[1].toUpperCase()}` : '';
  };

  const handleUploadClick = (op: Opportunity) => {
    setActiveUploadOp(op);
    document.getElementById('hiddenFileInput')?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFileForUpload(e.target.files[0]);
      setShowUploadModal(true);
    }
    // Reset file input
    setFileInputKey(Date.now());
  };

  const confirmUpload = async () => {
    if (!activeUploadOp || !selectedFileForUpload) return;
    
    setIsUploading(true);
    try {
      const resp = await opportunityService.uploadPdf(
         activeUploadOp.id, 
         selectedFileForUpload
      );
      
      if (resp.success) {
        // Update local state without fetching all again
        setOpportunities(prev => prev.map(op => {
          if (op.id === activeUploadOp.id) {
            return { ...op, linkDescarga: resp.url };
          }
          return op;
        }));
        setShowUploadModal(false);
        setSelectedFileForUpload(null);
        setActiveUploadOp(null);
        alert('✅ Archivo PDF subido correctamente.');
      }
    } catch (error: any) {
      console.error('Error uploading pdf:', error);
      alert('Error subiendo el archivo: ' + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenAISummary = async (op: Opportunity, force: boolean = false) => {
    // TIER 1: Check in-memory cache (current session)
    if (aiSummaries[op.id] && !force) {
      setActiveAISummary({ 
        id: op.id, 
        title: op.titulo || op.descripcion || 'Oportunidad', 
        summary: aiSummaries[op.id],
        complianceReport: (op as any).complianceReport
      });
      setShowAIModal(true);
      return;
    }

    // TIER 2: Check if summary is already saved in the DB (from a previous session)
    if ((op as any).aiSummary && !force) {
      const savedSummary = (op as any).aiSummary;
      setAiSummaries(prev => ({ ...prev, [op.id]: savedSummary }));
      setActiveAISummary({ 
        id: op.id, 
        title: op.titulo || op.descripcion || 'Oportunidad', 
        summary: savedSummary,
        complianceReport: (op as any).complianceReport 
      });
      setShowAIModal(true);
      return;
    }

    // TIER 3: Generate new summary via Groq
    setLoadingSummaryId(op.id);
    setShowAIModal(true); 
    setActiveAISummary({ 
      id: op.id, 
      title: op.titulo || op.descripcion || 'Oportunidad', 
      summary: '' 
    });

    try {
      const link = op.linkDescarga || (op as any).link;
      if (!link || link === 'No disponible') {
        throw new Error('No hay un documento disponible para resumir.');
      }

      const response = await fetch('http://localhost:3000/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: link })
      });

      const data = await response.json();
      
      if (data.success) {
        setAiSummaries(prev => ({ ...prev, [op.id]: data.summary }));
        setActiveAISummary(prev => prev ? { ...prev, summary: data.summary } : null);

        // Auto-transition: Identificada → Revisar when AI summary is viewed
        if (!op.status || op.status === 'Identificada') {
          handleStatusChange(op, 'Revisar');
        }

        // AUTO-SAVE: Guardar el resumen y los requisitos en la BD
        opportunityService.saveSummary(op.id, data.summary, data.requirements)
          .then(resp => {
            if (resp.complianceReport) {
              setActiveAISummary(prev => prev ? { ...prev, complianceReport: resp.complianceReport } : null);
              
              // Actualizar el estado local de opportunities para que al reabrir el modal se vea el reporte actualizado
              setOpportunities(prev => prev.map(o => o.id === op.id ? { 
                ...o, 
                aiSummary: data.summary, 
                complianceReport: resp.complianceReport 
              } : o));
            }
          })
          .catch(err => console.warn('No se pudo guardar el resumen en BD:', err));
      } else {
        throw new Error(data.message || 'Error al generar el resumen.');
      }
    } catch (error: any) {
      console.error('AI Summary Error:', error);
      setActiveAISummary(prev => prev ? { ...prev, summary: `⚠️ Error: ${error.message}` } : null);
    } finally {
      setLoadingSummaryId(null);
    }
  };

  const handleStatusChange = async (op: Opportunity, newStatus: string) => {
    // Optimistic update
    setOpportunities(prev => prev.map(o => o.id === op.id ? { ...o, status: newStatus } : o));
    try {
      await opportunityService.updateStatus(op.id, newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
      // Revert on failure
      setOpportunities(prev => prev.map(o => o.id === op.id ? { ...o, status: op.status } : o));
      alert('Error actualizando el estado.');
    }
  };

  if (!selectedSource) {
    return (
      <div className="opportunities-container">
        <div className="table-header">
          <h1>Selecciona una Fuente de Datos</h1>
        </div>
        <div className="source-selection-grid">
          {sources.map(source => (
            <div key={source.id} className="source-card" onClick={() => handleSourceSelect(source.id)}>
              <div className="source-icon" style={{ backgroundColor: `${source.color}15`, color: source.color }}>
                {source.icon}
              </div>
              <h3>{source.name}</h3>
              <p>{source.description}</p>
              <div className="source-stats">Ver resultados</div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="opportunities-container">
      <div className="table-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <button className="btn-back" onClick={handleBack}>
            <ArrowLeft size={18} /> Volver
          </button>
          <h1>{sources.find(s => s.id === selectedSource)?.name}</h1>
        </div>
      </div>

      <div className="filters-bar">
        <div className="filter-item">
          <label>Fecha Búsqueda</label>
          <input 
            type="date" 
            className="filter-date"
            value={filters.date}
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          />
        </div>
        <div className="filter-item">
          <label>Estado Tracking</label>
          <select 
            className="filter-select"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          >
            <option value="">Todos los estados</option>
            <option value="Identificada">Identificada</option>
            <option value="Revisar">Por Revisar</option>
            <option value="Postular">Postular</option>
            <option value="Ganado">Ganado</option>
            <option value="Perdido">Perdido</option>
          </select>
        </div>
        <div className="filter-item" style={{ flex: 1 }}>
          <label>Buscar descripción o entidad</label>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: '#94a3b8' }} />
            <input 
              type="text" 
              className="filter-input" 
              placeholder="Escribe para buscar..." 
              value={debouncedSearch}
              onChange={(e) => setDebouncedSearch(e.target.value)}
              style={{ paddingLeft: 36, width: '100%' }}
            />
          </div>
        </div>
        <div className="filter-item" style={{ justifyContent: 'flex-end' }}>
          <button className="btn-clear" onClick={handleClearFilters} title="Limpiar Filtros">
            <RotateCcw size={16} /> Limpiar
          </button>
        </div>
      </div>

      {/* Hidden file input for uploading manual PDF */}
      <input 
        type="file" 
        id="hiddenFileInput"
        key={fileInputKey}
        accept=".pdf" 
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      {/* Upload Confirmation Modal */}
      {showUploadModal && selectedFileForUpload && activeUploadOp && (
        <div className="modal-overlay" onClick={() => !isUploading && setShowUploadModal(false)}>
          <div className="modal-content-details" style={{ maxWidth: 500 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header-details">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ 
                  background: '#ebf8ff', 
                  color: '#3182ce',
                  padding: 8,
                  borderRadius: 8
                }}>
                  <Upload size={24} />
                </div>
                <h2>Confirmar Archivo</h2>
              </div>
              <button 
                className="btn-close-modal" 
                onClick={() => setShowUploadModal(false)}
                disabled={isUploading}
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body-details">
              <p style={{ color: '#4a5568', marginBottom: '1.5rem', lineHeight: '1.5' }}>
                ¿Deseas cargar y guardar el archivo <strong>'{selectedFileForUpload.name}'</strong> para la oportunidad <strong>{activeUploadOp.codigo}</strong>?<br/><br/>
                Esto reemplazará el enlace de descarga original y habilitará las opciones inteligentes de IA al instante.
              </p>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button 
                  className="btn-action disabled" 
                  style={{ padding: '0.5rem 1rem', width: 'auto' }}
                  onClick={() => setShowUploadModal(false)}
                  disabled={isUploading}
                >
                  Cancelar
                </button>
                <button 
                  className="btn-primary-details" 
                  style={{ opacity: isUploading ? 0.7 : 1 }}
                  onClick={confirmUpload}
                  disabled={isUploading}
                >
                  {isUploading ? 'Guardando...' : '✓ Guardar PDF'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="table-card">
        {loading ? (
          <div className="loading-table">Sincronizando con KODA Bot...</div>
        ) : (
          <div className="table-responsive">
            <table className="opp-table">
              <thead>
                <tr>
                  {selectedSource === '4' ? (
                    <>
                      <th style={{ width: '35%' }}>Título</th>
                      <th>Entidad</th>
                      <th>Fecha Publicación</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '5' ? (
                    <>
                      <th style={{ width: '40%' }}>Título</th>
                      <th>Fecha Publicación</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '6' ? (
                    <>
                      <th style={{ width: '30%' }}>Título</th>
                      <th style={{ width: '30%' }}>Descripción</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '7' ? (
                    <>
                      <th>Expediente</th>
                      <th style={{ width: '25%' }}>Descripción</th>
                      <th>Fecha de publicación</th>
                      <th>Etapa Inicial</th>
                      <th>Etapa Final</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '8' ? (
                    <>
                      <th>Zona Registral</th>
                      <th style={{ width: '20%' }}>Descripción</th>
                      <th>Fecha de publicación</th>
                      <th>Fecha de vencimiento</th>
                      <th>Plazo total</th>
                      <th>Falta</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '9' ? (
                    <>
                      <th>Codigo</th>
                      <th style={{ width: '25%' }}>Descripción</th>
                      <th>Fecha de Publicación</th>
                      <th>Postular hasta el</th>
                      <th>Vence en</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '10' ? (
                    <>
                      <th>HT</th>
                      <th>Contacto</th>
                      <th style={{ width: '25%' }}>Descripción</th>
                      <th>Fecha Publicación</th>
                      <th>Fecha Vencimiento</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : selectedSource === '11' ? (
                    <>
                      <th>Requerimiento</th>
                      <th>Procedimiento</th>
                      <th>Estrategia</th>
                      <th>Financiamiento</th>
                      <th>Proforma</th>
                      <th>Emisión</th>
                      <th>Límite</th>
                      <th>Entidad</th>
                      <th>RUC</th>
                      <th>Fecha Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  ) : (
                    <>
                      <th>
                        {selectedSource === '3' ? 'N° de Convocatoria' : 
                         selectedSource === '2' ? 'Nomenclatura' : 'Código'}
                      </th>
                      <th>{selectedSource === '3' ? 'Unidad Orgánica' : 'Entidad'}</th>
                      <th>Descripción</th>
                      <th>{selectedSource === '3' ? 'Cierre de Postulación' : 'Fecha Publicación'}</th>
                      <th>Fecha de Búsqueda</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {paginatedOpportunities.length > 0 ? paginatedOpportunities.map((op) => (
                  <tr key={op.id}>
                    {selectedSource === '4' ? (
                      // Layout for Page 4 (Gob.pe)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>
                            {op.titulo || op.descripcion}
                          </span>
                        </td>
                        <td>
                           <span style={{ fontWeight: 600, fontSize: '13px' }}>{op.entidad}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {op.linkDetalle && (
                              <a href={op.linkDetalle} target="_blank" rel="noreferrer" className="btn-action" title="Ver Detalle">
                                <ExternalLink size={18} />
                              </a>
                            )}
                            {op.linkDescarga && op.linkDescarga !== 'No disponible' ? (
                              <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar Documento">
                                <Download size={18} />
                              </a>
                            ) : (
                              <button className="btn-action disabled" title="No disponible" disabled>
                                <Download size={18} />
                              </button>
                            )}
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '5' ? (
                      // Layout for Page 5 (MIDAGRI)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>
                            {op.titulo || op.descripcion}
                          </span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar / Ver">
                              <Download size={18} />
                            </a>
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '6' ? (
                      // Layout for Page 6 (GICA)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px', color: '#1e293b' }}>
                            {op.titulo || op.descripcion}
                          </span>
                        </td>
                        <td>
                          <p style={{ 
                            fontSize: '13px', 
                            lineHeight: '1.2', 
                            display: '-webkit-box', 
                            WebkitLineClamp: 3, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden'
                          }}>
                            {op.descripcion || 'Sin descripción'}
                          </p>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a href={op.linkDetalle} target="_blank" rel="noreferrer" className="btn-action" title="Ver Publicación">
                              <ExternalLink size={18} />
                            </a>
                            {op.linkDescarga && op.linkDescarga !== 'No disponible' ? (
                              <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar Documento">
                                <Download size={18} />
                              </a>
                            ) : (
                              <button className="btn-action disabled" title="Descarga no disponible" disabled>
                                <Download size={18} />
                              </button>
                            )}
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '7' ? (
                      // Layout for Page 7 (Portal JNE)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px' }}>{op.codigo}</span>
                        </td>
                        <td>
                          <p style={{ 
                            fontSize: '13px', 
                            lineHeight: '1.2', 
                            display: '-webkit-box', 
                            WebkitLineClamp: 2, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden'
                          }}>
                            {(op.descripcion || op.titulo || '---').replace(/\s+/g, ' ').trim()}
                          </p>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: '#059669', fontWeight: 600 }}>{op.fechaInicioEtapa || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>{op.fechaFinEtapa || '---'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar TDR">
                              <Download size={18} />
                            </a>
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '8' ? (
                      // Layout for Page 8 (SUNARP)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px' }}>{op.zonaRegistral}</span>
                        </td>
                        <td>
                          <p style={{ 
                            fontSize: '13px', 
                            lineHeight: '1.2', 
                            display: '-webkit-box', 
                            WebkitLineClamp: 2, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden'
                          }}>
                            {(op.descripcion || op.titulo || '---').toString().replace(/\s+/g, ' ').trim()}
                          </p>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>{op.fechaVencimiento || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.plazoTotal || '---'}</span>
                        </td>
                        <td>
                           <span className="badge-status" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>
                              {op.falta || '---'}
                           </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Ver Documento">
                              <Download size={18} />
                            </a>
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '9' ? (
                      // Layout for Page 9 (LIMA-MUNICIPALIDAD)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px' }}>{op.codigo}</span>
                        </td>
                        <td>
                          <p style={{ 
                            fontSize: '13px', 
                            lineHeight: '1.2', 
                            display: '-webkit-box', 
                            WebkitLineClamp: 2, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden'
                          }}>
                            {(op.descripcion || op.titulo || '---').replace(/\s+/g, ' ').trim()}
                          </p>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{(op as any).publicacion || op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: '#059669', fontWeight: 600 }}>{(op as any).vencimiento || op.fechaVencimiento || '---'}</span>
                        </td>
                        <td>
                           <span className="badge-status" style={{ background: '#fef2f2', color: '#991b1b', border: '1px solid #fecaca' }}>
                              {(op.falta || '---').split('Especificaciones')[0].split('1°')[0].trim()}
                           </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a href={(op as any).link || op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar TDR">
                              <Download size={18} />
                            </a>
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '10' ? (
                      // Layout for Page 10 (PNSU)
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px' }}>{op.ht || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', fontWeight: 500 }}>{op.contacto || '---'}</span>
                        </td>
                        <td>
                          <p style={{ 
                            fontSize: '13px', 
                            lineHeight: '1.2', 
                            display: '-webkit-box', 
                            WebkitLineClamp: 2, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden'
                          }}>
                            {(op.descripcion || op.titulo || '---').replace(/\s+/g, ' ').trim()}
                          </p>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px', color: '#dc2626', fontWeight: 600 }}>{op.fechaVencimiento || '---'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar TDR">
                              <Download size={18} />
                            </a>
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : selectedSource === '11' ? (
                      // Layout for Page 11 (Perú Compras)
                      <>
                        <td><span style={{ fontSize: '12px' }}>{op.requerimiento || '---'}</span></td>
                        <td><span style={{ fontSize: '12px' }}>{op.contratacion || '---'}</span></td>
                        <td><span style={{ fontSize: '12px' }}>{op.estrategia || '---'}</span></td>
                        <td><span style={{ fontSize: '12px' }}>{op.financiamiento || '---'}</span></td>
                        <td><span style={{ fontWeight: 700, fontSize: '13px' }}>{op.proforma || '---'}</span></td>
                        <td><span style={{ fontSize: '12px' }}>{op.emision || '---'}</span></td>
                        <td><span style={{ fontSize: '12px', color: '#dc2626', fontWeight: 600 }}>{op.limite || '---'}</span></td>
                        <td><span style={{ fontSize: '12px' }}>{op.entidad || '---'}</span></td>
                        <td><span style={{ fontSize: '12px' }}>{op.ruc || '---'}</span></td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '12px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '10px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button 
                              className="btn-action" 
                              onClick={() => {
                                setActiveDetails(op);
                                setShowDetailsModal(true);
                              }} 
                              title="Ver Detalles Cotizados"
                              style={{ color: '#0ea5e9' }}
                            >
                              <FileText size={18} />
                            </button>
                            <button 
                              className="btn-action disabled" 
                              title="Descargar Proforma (Bloqueado)"
                              disabled
                            >
                              <Download size={18} />
                            </button>
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo original: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    ) : (
                      // Standard Layout for other pages
                      <>
                        <td>
                          <span style={{ fontWeight: 700, fontSize: '13px' }}>#{op.codigo}</span>
                        </td>
                        <td>
                           <span style={{ fontWeight: 600, fontSize: '13px' }}>{op.entidad}</span>
                        </td>
                        <td>
                          <p style={{ 
                            fontSize: '13px', 
                            lineHeight: '1.4', 
                            display: '-webkit-box', 
                            WebkitLineClamp: 2, 
                            WebkitBoxOrient: 'vertical', 
                            overflow: 'hidden',
                            maxWidth: '300px'
                          }}>
                            {op.descripcion}
                          </p>
                        </td>
                        <td>
                          <span style={{ fontSize: '13px' }}>{op.fechaPublicacion || '---'}</span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column' }}>
                            <span style={{ fontSize: '13px', fontWeight: 500 }}>{new Date(op.db_created_at).toLocaleDateString()}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(op.db_created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </td>
                        <td>
                          <select
                            className={`badge-status ${op.status?.toLowerCase() || 'identificada'}`}
                            value={op.status || 'Identificada'}
                            onChange={(e) => handleStatusChange(op, e.target.value)}
                            style={{ cursor: 'pointer', border: 'none', outline: 'none', appearance: 'auto' }}
                          >
                            <option value="Identificada">Identificada</option>
                            <option value="Revisar">Por Revisar</option>
                            <option value="Postular">Postular</option>
                            <option value="Ganado">Ganado</option>
                            <option value="Perdido">Perdido</option>
                          </select>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {op.linkDetalle && (
                              <a href={op.linkDetalle} target="_blank" rel="noreferrer" className="btn-action" title="Ver Detalle">
                                <ExternalLink size={18} />
                              </a>
                            )}
                            {op.linkDescarga === 'No disponible' || !op.linkDescarga ? (
                              <button 
                                className="btn-action disabled" 
                                title="Descarga: No disponible"
                                style={{ opacity: 0.5, cursor: 'not-allowed' }}
                                disabled
                              >
                                <Download size={18} />
                              </button>
                            ) : (
                              <a href={op.linkDescarga} target="_blank" rel="noreferrer" className="btn-action" title="Descargar Documento">
                                <Download size={18} />
                              </a>
                            )}
                            {isPdfLink(op) ? (
                            <button 
                              className="btn-action" 
                              title="Ver Resumen IA"
                              onClick={() => handleOpenAISummary(op)}
                            >
                              <Sparkles size={18} style={{ color: '#0ea5e9' }} />
                            </button>
                            ) : (
                            <>
                              <button 
                                className="btn-action disabled" 
                                title={`Resumen IA no disponible (Archivo originial: ${getFileExtension(op)})`}
                                disabled
                                style={{ opacity: 0.4, cursor: 'not-allowed' }}
                              >
                                <Sparkles size={18} />
                              </button>
                              <button
                                className="btn-action"
                                title={`Subir PDF manualmente (Original: ${getFileExtension(op)})`}
                                onClick={() => handleUploadClick(op)}
                                style={{ color: '#3182ce', background: '#ebf8ff' }}
                              >
                                <Upload size={18} />
                              </button>
                            </>
                            )}
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                      No se encontraron oportunidades con los filtros seleccionados.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
        
        {!loading && opportunities.length > 0 && (
          <div className="table-footer">
            <div className="total-results">
              Total: <strong>{totalResults}</strong> resultados
            </div>
            <div className="pagination-controls">
              <div className="page-size-selector">
                <span>Filas por página:</span>
                <select 
                  value={pageSize} 
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="page-size-select"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
              <div className="page-navigation">
                <button 
                  className="btn-page" 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="page-info">
                  Página <strong>{currentPage}</strong> de <strong>{totalPages}</strong>
                </span>
                <button 
                  className="btn-page" 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Detalles Cotizados (Peru Compras) */}
      {showDetailsModal && activeDetails && (
        <div className="modal-overlay" onClick={() => setShowDetailsModal(false)}>
          <div className="modal-content-details" onClick={e => e.stopPropagation()}>
            <div className="modal-header-details">
              <h2>DETALLES COTIZADOS: {activeDetails.proforma}</h2>
              <button className="btn-close-modal" onClick={() => setShowDetailsModal(false)}>
                <X size={24} />
              </button>
            </div>
            <div className="modal-body-details">
              <table className="details-table">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Ficha-Producto</th>
                    <th>Dirección</th>
                    <th>Inicio Entrega</th>
                    <th>Fin Entrega</th>
                    <th>Cantidad</th>
                    <th>Precio Unitario</th>
                    <th>IGV</th>
                    <th>Sub Total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{activeDetails.producto || '---'}</td>
                    <td>{activeDetails.fichaProducto || '---'}</td>
                    <td>{activeDetails.direccion || '---'}</td>
                    <td>{activeDetails.inicioEntrega || '---'}</td>
                    <td>{activeDetails.finEntrega || '---'}</td>
                    <td>{activeDetails.cantidad || '---'}</td>
                    <td>{activeDetails.precioUnitario || '---'}</td>
                    <td>{activeDetails.igv || '---'}</td>
                    <td><span style={{ fontWeight: 700, color: '#16a34a' }}>{activeDetails.subTotal || '---'}</span></td>
                  </tr>
                </tbody>
              </table>
              <div className="modal-extra-info">
                <p><strong>Entidad:</strong> {activeDetails.entidad}</p>
                <p><strong>Procedimiento/Catálogo:</strong> {activeDetails.contratacion}</p>
              </div>
            </div>
            <div className="modal-footer-details">
              <button className="btn-primary-details" onClick={() => setShowDetailsModal(false)}>
                Cerrar Detalle
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Resumen IA */}
      {showAIModal && activeAISummary && (
        <div className="modal-overlay ai-modal">
          <div className="modal-content-details ai-content">
            <div className="modal-header-details ai-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="ai-brand-icon">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h2>KODA AI Analysis</h2>
                  <p style={{ margin: 0, fontSize: '11px', color: '#94a3b8' }}>
                    Resumen inteligente de documento
                  </p>
                </div>
              </div>
              <button className="btn-close-modal" onClick={() => setShowAIModal(false)}>
                <X size={20} />
              </button>
            </div>
            
            <div className="modal-body-details ai-body">
              <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#1e293b' }}>
                {activeAISummary.title}
              </h3>

              {loadingSummaryId === activeAISummary.id ? (
                <div className="ai-loading-container">
                  <div className="ai-pulse-ring"></div>
                  <div className="ai-loading-content">
                    <Sparkles className="spinning-ai" size={32} />
                    <p>KODA está analizando el documento...</p>
                    <span>Extrayendo requisitos y plazos críticos</span>
                  </div>
                </div>
              ) : (
                <div className="ai-layout-split">
                  <div className="ai-summary-pane">
                    <div className="ai-summary-text markdown-body">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {activeAISummary.summary}
                      </ReactMarkdown>
                    </div>
                  </div>

                  {activeAISummary.complianceReport ? (
                    <div className="ai-compliance-pane">
                      <div className="compliance-header">
                        <div className="score-badge">
                          <Trophy size={16} />
                          <span>Score de Aptitud: <strong>{activeAISummary.complianceReport.score}%</strong></span>
                        </div>
                        <button 
                          className="btn-refresh-ai" 
                          title="Volver a calcular comparación con mi perfil actual"
                          onClick={() => {
                            const op = opportunities.find(o => o.id === activeAISummary.id);
                            if (op) handleOpenAISummary(op, true);
                          }}
                        >
                          <RotateCcw size={14} /> Refrescar
                        </button>
                        <div className="progress-bar-container">
                          <div 
                            className="progress-bar-fill" 
                            style={{ 
                              width: `${activeAISummary.complianceReport.score}%`,
                              backgroundColor: activeAISummary.complianceReport.score > 70 ? '#10b981' : '#f59e0b'
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="compliance-sections">
                        {/* Certificaciones */}
                        <div className="compliance-section">
                          <h4>Certificaciones Empresa</h4>
                          {activeAISummary.complianceReport.details.certifications.map((cert: any, idx: number) => (
                            <div key={idx} className={`compliance-item ${cert.status}`}>
                              {cert.status === 'pass' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                              <span className="comp-msg">{cert.message || cert.name}</span>
                            </div>
                          ))}
                        </div>

                        {/* Experiencia */}
                        <div className="compliance-section">
                          <h4>Experiencia Requerida</h4>
                          {activeAISummary.complianceReport.details.experience.map((exp: any, idx: number) => (
                            <div key={idx} className={`compliance-item ${exp.status}`}>
                              {exp.status === 'pass' ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                              <div className="exp-info">
                                <span className="exp-kw">{exp.keyword}</span>
                                <span className="comp-msg">{exp.message || `Necesitas: ${exp.required.toLocaleString()} | Tienes: ${exp.user_has.toLocaleString()}`}</span>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Personal */}
                        <div className="compliance-section">
                          <h4>Personal Clave</h4>
                          {activeAISummary.complianceReport.details.personnel.map((pers: any, idx: number) => (
                            <div key={idx} className={`compliance-item ${pers.status}`}>
                              {pers.status === 'pass' ? <CheckCircle2 size={16} /> : (pers.status === 'warning' ? <AlertCircle size={16} /> : <XCircle size={16} />)}
                              <div className="exp-info">
                                <span className="exp-kw">{pers.position}</span>
                                <span className="comp-msg">
                                  {pers.message || (
                                    <>
                                      {pers.required_cert && `Cert: ${pers.required_cert} | `}
                                      {pers.required_years > 0 && `Exp: Requerida: ${pers.required_years} / Tú: ${pers.user_has_years}`}
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="ai-compliance-pane empty">
                       <div className="compliance-empty-state">
                          <AlertCircle size={40} color="#94a3b8" />
                          <h4>Reporte No Disponible</h4>
                          <p>La IA no pudo extraer requisitos técnicos estructurados de este documento para generar una comparación automática.</p>
                          <button 
                            className="btn-retry-ai"
                            onClick={() => {
                              // Force re-run by calling handleOpenAISummary with force=true
                              const opId = activeAISummary.id;
                              const op = opportunities.find(o => o.id === opId);
                              if (op) handleOpenAISummary(op, true);
                            }}
                          >
                            Reintentar Análisis
                          </button>
                       </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="modal-footer-details">
              <button 
                className="btn-primary-details" 
                onClick={() => setShowAIModal(false)}
                style={{ width: '100%', maxWidth: '200px' }}
              >
                Cerrar Análisis
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OpportunitiesView;
