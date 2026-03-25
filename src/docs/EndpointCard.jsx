import { useState } from 'react';
import CodeBlock from './CodeBlock';
import { ERRORES_COMUNES } from './docsData';

const COLOR_METODO = {
  GET:    { bg: '#dcfce7', color: '#15803d', borde: '#86efac' },
  POST:   { bg: '#dbeafe', color: '#1d4ed8', borde: '#93c5fd' },
  PUT:    { bg: '#fef9c3', color: '#a16207', borde: '#fde047' },
  DELETE: { bg: '#fee2e2', color: '#b91c1c', borde: '#fca5a5' },
};

/**
 * Tarjeta completa de un endpoint de la API.
 * @param {object} endpoint - Datos del endpoint desde docsData.js
 * @param {string} baseUrl  - URL base del ambiente actual
 */
export default function EndpointCard({ endpoint, baseUrl }) {
  const [expandido, setExpandido] = useState(true);
  const colores = COLOR_METODO[endpoint.metodo] || COLOR_METODO.GET;

  const urlCompleta = `${baseUrl}${endpoint.url}`;

  return (
    <div id={endpoint.id} style={s.card}>
      {/* ── Cabecera ─────────────────────────────────────────── */}
      <div
        style={s.cardHeader}
        onClick={() => setExpandido(v => !v)}
        role="button"
        aria-expanded={expandido}
      >
        <div style={s.headerIzq}>
          <span style={{ ...s.badge, background: colores.bg, color: colores.color, border: `1px solid ${colores.borde}` }}>
            {endpoint.metodo}
          </span>
          <div>
            <div style={s.nombreEndpoint}>{endpoint.nombre}</div>
            <code style={s.urlPreview}>{endpoint.url}</code>
          </div>
        </div>
        <span style={s.chevron}>{expandido ? '▲' : '▼'}</span>
      </div>

      {expandido && (
        <div style={s.body}>
          {/* Descripción */}
          <p style={s.descripcion}>{endpoint.descripcion}</p>

          {/* URL completa */}
          <div style={s.bloque}>
            <h4 style={s.subtitulo}>URL</h4>
            <CodeBlock
              codigo={`${endpoint.metodo} ${urlCompleta}${endpoint.queryParams ? `?numero={valor}` : ''}`}
              lenguaje="http"
              titulo="Request"
            />
          </div>

          {/* Headers */}
          <div style={s.bloque}>
            <h4 style={s.subtitulo}>Headers</h4>
            <table style={s.tabla}>
              <thead>
                <tr>
                  <th style={s.th}>Nombre</th>
                  <th style={s.th}>Valor</th>
                  <th style={{ ...s.th, width: '90px' }}>Requerido</th>
                </tr>
              </thead>
              <tbody>
                {endpoint.headers.map(h => (
                  <tr key={h.nombre} style={s.tr}>
                    <td style={s.tdMono}>{h.nombre}</td>
                    <td style={s.tdMono}>{h.valor}</td>
                    <td style={{ ...s.td, textAlign: 'center' }}>
                      {h.requerido
                        ? <span style={s.badgeSi}>Sí</span>
                        : <span style={s.badgeNo}>No</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Query Params */}
          {endpoint.queryParams && endpoint.queryParams.length > 0 && (
            <div style={s.bloque}>
              <h4 style={s.subtitulo}>Query Params</h4>
              <table style={s.tabla}>
                <thead>
                  <tr>
                    <th style={s.th}>Parámetro</th>
                    <th style={s.th}>Tipo</th>
                    <th style={{ ...s.th, width: '90px' }}>Requerido</th>
                    <th style={s.th}>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {endpoint.queryParams.map(p => (
                    <tr key={p.nombre} style={s.tr}>
                      <td style={s.tdMono}>{p.nombre}</td>
                      <td style={s.tdTipo}>{p.tipo}</td>
                      <td style={{ ...s.td, textAlign: 'center' }}>
                        {p.requerido
                          ? <span style={s.badgeSi}>Sí</span>
                          : <span style={s.badgeNo}>No</span>}
                      </td>
                      <td style={s.td}>{p.descripcion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Body */}
          {endpoint.body && endpoint.body.length > 0 && (
            <div style={s.bloque}>
              <h4 style={s.subtitulo}>Body (JSON)</h4>
              <table style={s.tabla}>
                <thead>
                  <tr>
                    <th style={s.th}>Campo</th>
                    <th style={s.th}>Tipo</th>
                    <th style={{ ...s.th, width: '90px' }}>Requerido</th>
                    <th style={s.th}>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {endpoint.body.map(b => (
                    <tr key={b.nombre} style={s.tr}>
                      <td style={s.tdMono}>{b.nombre}</td>
                      <td style={s.tdTipo}>{b.tipo}</td>
                      <td style={{ ...s.td, textAlign: 'center' }}>
                        {b.requerido
                          ? <span style={s.badgeSi}>Sí</span>
                          : <span style={s.badgeNo}>No</span>}
                      </td>
                      <td style={s.td}>{b.descripcion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Ejemplo de request */}
          <div style={s.bloque}>
            <h4 style={s.subtitulo}>Ejemplo de Request</h4>
            <CodeBlock
              codigo={endpoint.ejemploRequest}
              lenguaje={endpoint.metodo === 'GET' ? 'http' : 'json'}
              titulo={endpoint.metodo === 'GET' ? 'HTTP' : 'Body · application/json'}
            />
          </div>

          {/* Ejemplo de response */}
          <div style={s.bloque}>
            <h4 style={s.subtitulo}>Response 200 · OK</h4>
            <CodeBlock
              codigo={endpoint.ejemploResponse}
              lenguaje="json"
              titulo="application/json"
            />
          </div>

          {/* Errores posibles */}
          {endpoint.errores && endpoint.errores.length > 0 && (
            <div style={s.bloque}>
              <h4 style={s.subtitulo}>Posibles errores</h4>
              <table style={s.tabla}>
                <thead>
                  <tr>
                    <th style={{ ...s.th, width: '80px' }}>HTTP</th>
                    <th style={s.th}>Código</th>
                    <th style={s.th}>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {endpoint.errores.map(codigoError => {
                    const err = ERRORES_COMUNES.find(e => e.codigo === codigoError);
                    if (!err) return null;
                    return (
                      <tr key={codigoError} style={s.tr}>
                        <td style={{ ...s.td, textAlign: 'center' }}>
                          <span style={err.http >= 500 ? s.badgeError500 : err.http >= 400 ? s.badgeError400 : s.badgeOk}>
                            {err.http}
                          </span>
                        </td>
                        <td style={s.tdMono}>{err.codigo}</td>
                        <td style={s.td}>{err.descripcion}</td>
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
  );
}

const s = {
  card: {
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    marginBottom: '1.25rem',
    overflow: 'hidden',
    background: '#fff',
    boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.875rem 1.25rem',
    cursor: 'pointer',
    background: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    userSelect: 'none',
  },
  headerIzq: { display: 'flex', alignItems: 'center', gap: '0.875rem' },
  badge: {
    fontSize: '0.72rem',
    fontWeight: 700,
    fontFamily: 'monospace',
    padding: '0.25rem 0.6rem',
    borderRadius: '5px',
    letterSpacing: '0.05em',
    whiteSpace: 'nowrap',
  },
  nombreEndpoint: { fontWeight: 600, color: '#1e293b', fontSize: '0.9rem' },
  urlPreview: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontFamily: 'monospace',
    display: 'block',
    marginTop: '0.1rem',
  },
  chevron: { color: '#94a3b8', fontSize: '0.75rem' },
  body: { padding: '1.25rem 1.5rem' },
  descripcion: {
    color: '#475569',
    fontSize: '0.875rem',
    lineHeight: 1.6,
    marginTop: 0,
    marginBottom: '1.25rem',
  },
  bloque: { marginBottom: '1.5rem' },
  subtitulo: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    margin: '0 0 0.5rem',
  },
  tabla: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.82rem',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  th: {
    background: '#f1f5f9',
    padding: '0.5rem 0.75rem',
    textAlign: 'left',
    fontWeight: 600,
    color: '#475569',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '0.77rem',
  },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '0.5rem 0.75rem', color: '#374151', verticalAlign: 'top' },
  tdMono: {
    padding: '0.5rem 0.75rem',
    fontFamily: 'monospace',
    fontSize: '0.78rem',
    color: '#1d4ed8',
    verticalAlign: 'top',
  },
  tdTipo: {
    padding: '0.5rem 0.75rem',
    fontFamily: 'monospace',
    fontSize: '0.78rem',
    color: '#7c3aed',
    verticalAlign: 'top',
  },
  badgeSi: {
    background: '#dcfce7', color: '#15803d',
    fontSize: '0.7rem', fontWeight: 600,
    padding: '0.15rem 0.45rem', borderRadius: '4px',
  },
  badgeNo: {
    background: '#f1f5f9', color: '#94a3b8',
    fontSize: '0.7rem', fontWeight: 600,
    padding: '0.15rem 0.45rem', borderRadius: '4px',
  },
  badgeOk: {
    background: '#dcfce7', color: '#15803d',
    fontSize: '0.72rem', fontWeight: 700,
    padding: '0.2rem 0.5rem', borderRadius: '4px',
  },
  badgeError400: {
    background: '#fef9c3', color: '#a16207',
    fontSize: '0.72rem', fontWeight: 700,
    padding: '0.2rem 0.5rem', borderRadius: '4px',
  },
  badgeError500: {
    background: '#fee2e2', color: '#b91c1c',
    fontSize: '0.72rem', fontWeight: 700,
    padding: '0.2rem 0.5rem', borderRadius: '4px',
  },
};
