import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import DocsSidebar from '../docs/DocsSidebar';
import EndpointCard from '../docs/EndpointCard';
import CodeBlock from '../docs/CodeBlock';
import {
  META,
  SECCIONES_SERVICIOS,
  ERRORES_COMUNES,
  VARIABLES_TEMPLATES,
} from '../docs/docsData';

// ─── Componente auxiliar: cabecera de sección ─────────────────────────────────
function SeccionTitulo({ id, icono, titulo, descripcion }) {
  return (
    <div id={id} style={sT.wrapper}>
      <div style={sT.cabecera}>
        {icono && <span style={sT.icono}>{icono}</span>}
        <h2 style={sT.titulo}>{titulo}</h2>
      </div>
      {descripcion && <p style={sT.descripcion}>{descripcion}</p>}
    </div>
  );
}
const sT = {
  wrapper: { marginBottom: '1.75rem', scrollMarginTop: '1.5rem' },
  cabecera: { display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.5rem' },
  icono: { fontSize: '1.5rem' },
  titulo: { margin: 0, color: '#0f172a', fontSize: '1.35rem', fontWeight: 700 },
  descripcion: { color: '#475569', fontSize: '0.9rem', lineHeight: 1.65, margin: 0 },
};

// ─── Página principal ─────────────────────────────────────────────────────────
export default function Docs() {
  const [seccionActiva, setSeccionActiva] = useState('bienvenida');
  const [ambiente, setAmbiente] = useState('dev');
  const contentRef = useRef(null);

  const baseUrl = ambiente === 'dev' ? META.baseUrlDev : META.baseUrlProd;

  // Detectar sección activa al hacer scroll
  useEffect(() => {
    const ids = [
      'bienvenida', 'autenticacion',
      ...SECCIONES_SERVICIOS.flatMap(s => [s.id, ...s.endpoints.map(e => e.id)]),
      'errores', 'planes',
    ];

    const observer = new IntersectionObserver(
      entries => {
        const visible = entries.filter(e => e.isIntersecting);
        if (visible.length > 0) {
          setSeccionActiva(visible[0].target.id);
        }
      },
      { rootMargin: '-10% 0px -80% 0px', threshold: 0 }
    );

    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div style={s.pagina}>
      {/* ── Sidebar ──────────────────────────────────────── */}
      <DocsSidebar
        secciones={SECCIONES_SERVICIOS}
        seccionActiva={seccionActiva}
        onNavegar={setSeccionActiva}
      />

      {/* ── Contenido principal ──────────────────────────── */}
      <main style={s.main} ref={contentRef}>

        {/* Barra superior */}
        <div style={s.topbar}>
          <div style={s.topbarIzq}>
            <Link to="/dashboard" style={s.linkVolver}>← Volver al dashboard</Link>
          </div>
          <div style={s.topbarDer}>
            <span style={s.ambienteLabel}>Ambiente:</span>
            <div style={s.toggleGrupo}>
              <button
                onClick={() => setAmbiente('dev')}
                style={{ ...s.toggleBtn, ...(ambiente === 'dev' ? s.toggleActivo : {}) }}
              >
                Desarrollo
              </button>
              <button
                onClick={() => setAmbiente('prod')}
                style={{ ...s.toggleBtn, ...(ambiente === 'prod' ? s.toggleActivo : {}) }}
              >
                Producción
              </button>
            </div>
            <code style={s.baseUrlDisplay}>{baseUrl}</code>
          </div>
        </div>

        <div style={s.contenido}>

          {/* ═══════════════════════════════════════════════════
              SECCIÓN: BIENVENIDA
          ═══════════════════════════════════════════════════ */}
          <div id="bienvenida" style={{ ...s.seccion, scrollMarginTop: '0' }}>
            <div style={s.bienvenidaBanner}>
              <div style={s.bienvenidaTexto}>
                <h1 style={s.bienvenidaTitulo}>
                  👋 {META.titulo}
                </h1>
                <p style={s.bienvenidaDesc}>{META.descripcion}</p>
                <div style={s.pilasServicio}>
                  {SECCIONES_SERVICIOS.map(s2 => (
                    <span key={s2.id} style={s.chipServicio}>
                      {s2.icono} {s2.titulo}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* URL Base */}
            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>🌐 URL Base</h3>
              <p style={s.infoCardDesc}>Todos los endpoints usan esta URL como prefijo:</p>
              <div style={s.dosColumnas}>
                <div>
                  <div style={s.ambienteTag}>Desarrollo</div>
                  <CodeBlock codigo={META.baseUrlDev} lenguaje="http" />
                </div>
                <div>
                  <div style={s.ambienteTag}>Producción</div>
                  <CodeBlock codigo={META.baseUrlProd} lenguaje="http" />
                </div>
              </div>
            </div>

            {/* Servicios disponibles */}
            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>📦 Servicios disponibles</h3>
              <div style={s.gridServicios}>
                {SECCIONES_SERVICIOS.map(sv => (
                  <div key={sv.id} style={s.servicioChip}>
                    <span style={s.servicioIcono}>{sv.icono}</span>
                    <div>
                      <div style={s.servicioNombre}>{sv.titulo}</div>
                      <div style={s.servicioDesc}>{sv.descripcion.substring(0, 70)}...</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════
              SECCIÓN: AUTENTICACIÓN
          ═══════════════════════════════════════════════════ */}
          <div id="autenticacion" style={s.seccion}>
            <SeccionTitulo
              id="autenticacion-titulo"
              icono="🔑"
              titulo="Autenticación"
              descripcion="El sistema usa autenticación en dos capas para los endpoints de servicios: un JWT para identificar al usuario y un API Key para autorizar el consumo."
            />

            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>Headers requeridos para <code style={s.inlineCode}>/servicios/**</code></h3>
              <p style={s.infoCardDesc}>Cada request a RENIEC, SUNAT, SMS y Correo debe incluir ambos headers:</p>
              <CodeBlock
                codigo={
                  `Authorization: Bearer <tu_jwt>\nX-API-Key: <tu_api_key>`
                }
                lenguaje="http"
                titulo="Headers obligatorios"
              />
              <div style={s.tablaInfo}>
                <div style={s.tablaInfoFila}>
                  <div style={s.tablaInfoCelda}>
                    <code style={s.inlineCode}>Authorization</code>
                  </div>
                  <div style={s.tablaInfoTexto}>
                    JWT obtenido al hacer <strong>POST /auth/login</strong>. Expira en 1 hora. Identifica tu cuenta y plan activo.
                  </div>
                </div>
                <div style={s.tablaInfoFila}>
                  <div style={s.tablaInfoCelda}>
                    <code style={s.inlineCode}>X-API-Key</code>
                  </div>
                  <div style={s.tablaInfoTexto}>
                    Tu API Key personal. Se genera al registrarte y se entrega <strong>una sola vez</strong>. Si lo pierdes, debes regenerarlo desde tu perfil. Nunca se almacena en texto plano.
                  </div>
                </div>
              </div>
            </div>

            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>🔐 Cómo obtener tu JWT</h3>
              <CodeBlock
                codigo={`POST ${META.baseUrlDev}/auth/login\nContent-Type: application/json\n\n{\n  "email": "tu@email.com",\n  "password": "TuContraseña"\n}`}
                lenguaje="http"
                titulo="Login"
              />
              <p style={{ ...s.infoCardDesc, marginTop: '0.75rem' }}>
                La respuesta incluye el campo <code style={s.inlineCode}>jwt</code> que debes incluir en el header <code style={s.inlineCode}>Authorization: Bearer ...</code>
              </p>
            </div>

            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>🗝️ Tu API Key</h3>
              <p style={s.infoCardDesc}>
                Tu API Key se genera automáticamente cuando te registras y se muestra <strong>una única vez</strong> en la respuesta del registro. Guárdalo en un lugar seguro.
              </p>
              <p style={s.infoCardDesc}>
                Si lo perdiste, ve a <strong>Perfil → Regenerar API Key</strong> desde el dashboard. Al regenerar, el anterior queda inválido de inmediato.
              </p>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════
              SECCIONES: SERVICIOS (RENIEC, SUNAT, SMS, CORREO)
          ═══════════════════════════════════════════════════ */}
          {SECCIONES_SERVICIOS.map(seccion => (
            <div key={seccion.id} id={seccion.id} style={s.seccion}>
              <SeccionTitulo
                icono={seccion.icono}
                titulo={seccion.titulo}
                descripcion={seccion.descripcion}
              />
              {seccion.endpoints.map(endpoint => (
                <EndpointCard
                  key={endpoint.id}
                  endpoint={endpoint}
                  baseUrl={baseUrl}
                />
              ))}
            </div>
          ))}

          {/* ═══════════════════════════════════════════════════
              SECCIÓN: ERRORES
          ═══════════════════════════════════════════════════ */}
          <div id="errores" style={s.seccion}>
            <SeccionTitulo
              icono="⚠️"
              titulo="Errores"
              descripcion="Todos los errores devuelven un JSON con la misma estructura. El campo `ok` siempre es `false`, y `codigo` identifica el tipo de error."
            />

            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>Estructura de error</h3>
              <CodeBlock
                codigo={JSON.stringify({
                  ok: false,
                  codigo: 'LIMITE_ALCANZADO',
                  mensaje: 'Has alcanzado el límite de consumos de tu plan FREE (10/10). Cambia tu plan para continuar.',
                  detalles: {
                    consumoActual: 10,
                    limiteMaximo: 10,
                    plan: 'FREE',
                  },
                }, null, 2)}
                lenguaje="json"
                titulo="application/json"
              />
            </div>

            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>Catálogo de errores</h3>
              <table style={s.tablaErrores}>
                <thead>
                  <tr>
                    <th style={s.th}>HTTP</th>
                    <th style={s.th}>Código</th>
                    <th style={s.th}>Descripción</th>
                  </tr>
                </thead>
                <tbody>
                  {ERRORES_COMUNES.map(err => (
                    <tr key={err.codigo} style={s.tr}>
                      <td style={{ ...s.td, textAlign: 'center' }}>
                        <span style={
                          err.http >= 500 ? s.badgeRojo :
                          err.http === 429 ? s.badgeNaranja :
                          err.http >= 400 ? s.badgeAmarillo :
                          s.badgeVerde
                        }>
                          {err.http}
                        </span>
                      </td>
                      <td style={s.tdMono}>{err.codigo}</td>
                      <td style={s.td}>{err.descripcion}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════
              SECCIÓN: PLANES Y LÍMITES
          ═══════════════════════════════════════════════════ */}
          <div id="planes" style={{ ...s.seccion, marginBottom: '4rem' }}>
            <SeccionTitulo
              icono="📊"
              titulo="Planes y Límites"
              descripcion="Cada plan define cuántos consumos puedes hacer por mes en cada servicio. El contador se reinicia el primer día de cada mes."
            />

            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>Límites mensuales por servicio</h3>
              <table style={s.tablaErrores}>
                <thead>
                  <tr>
                    <th style={s.th}>Plan</th>
                    <th style={{ ...s.th, textAlign: 'center' }}>RENIEC</th>
                    <th style={{ ...s.th, textAlign: 'center' }}>SUNAT</th>
                    <th style={{ ...s.th, textAlign: 'center' }}>SMS</th>
                    <th style={{ ...s.th, textAlign: 'center' }}>Correo</th>
                    <th style={{ ...s.th, textAlign: 'center' }}>Precio</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { nombre: 'FREE',       limite: '10',        precio: 'Gratis',   color: '#f1f5f9' },
                    { nombre: 'BASIC',      limite: '100',       precio: 'S/ 29/mes',color: '#f0fdf4' },
                    { nombre: 'PRO',        limite: '1,000',     precio: 'S/ 79/mes',color: '#eff6ff' },
                    { nombre: 'ENTERPRISE', limite: 'Ilimitado', precio: 'A consultar', color: '#fdf4ff' },
                  ].map(plan => (
                    <tr key={plan.nombre} style={{ ...s.tr, background: plan.color }}>
                      <td style={{ ...s.td, fontWeight: 700 }}>{plan.nombre}</td>
                      <td style={{ ...s.td, textAlign: 'center' }}>{plan.limite}</td>
                      <td style={{ ...s.td, textAlign: 'center' }}>{plan.limite}</td>
                      <td style={{ ...s.td, textAlign: 'center' }}>{plan.limite}</td>
                      <td style={{ ...s.td, textAlign: 'center' }}>{plan.limite}</td>
                      <td style={{ ...s.td, textAlign: 'center', fontWeight: 600 }}>{plan.precio}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ ...s.infoCardDesc, marginTop: '0.75rem', fontSize: '0.8rem' }}>
                💡 ENTERPRISE no tiene registros en la tabla de límites, lo que equivale a consumo ilimitado.
                Para cambiar de plan, ve a <strong>Perfil → Cambiar plan</strong> desde el dashboard.
              </p>
            </div>

            {/* Variables de templates */}
            <div style={s.infoCard}>
              <h3 style={s.infoCardTitulo}>📝 Variables por template</h3>
              <p style={s.infoCardDesc}>Referencia de variables disponibles en cada template de SMS y Correo:</p>
              {Object.entries(VARIABLES_TEMPLATES).map(([codigo, vars]) => (
                <div key={codigo} style={s.templateFila}>
                  <code style={s.templateCodigo}>{codigo}</code>
                  <div style={s.templateVars}>
                    {(Array.isArray(vars) ? vars : [...(vars.correo || []), ...(vars.sms || []).filter(v => !vars.correo?.includes(v))]).map(v => (
                      <span key={v} style={s.varChip}>{`{{${v}}}`}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}

// ─── Estilos ──────────────────────────────────────────────────────────────────
const s = {
  pagina: {
    display: 'flex',
    minHeight: '100vh',
    background: '#f8fafc',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  main: {
    flex: 1,
    overflowY: 'auto',
    minWidth: 0,
  },
  topbar: {
    position: 'sticky',
    top: 0,
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.6rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 10,
    boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
  },
  topbarIzq: { display: 'flex', alignItems: 'center', gap: '1rem' },
  topbarDer: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  linkVolver: {
    color: '#2563EB',
    textDecoration: 'none',
    fontSize: '0.82rem',
    fontWeight: 500,
  },
  ambienteLabel: { fontSize: '0.78rem', color: '#64748b' },
  toggleGrupo: {
    display: 'flex',
    border: '1px solid #d1d5db',
    borderRadius: '6px',
    overflow: 'hidden',
  },
  toggleBtn: {
    padding: '0.3rem 0.7rem',
    fontSize: '0.77rem',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#64748b',
    fontWeight: 500,
  },
  toggleActivo: {
    background: '#2563EB',
    color: '#fff',
  },
  baseUrlDisplay: {
    fontSize: '0.72rem',
    color: '#475569',
    fontFamily: 'monospace',
    background: '#f1f5f9',
    padding: '0.25rem 0.6rem',
    borderRadius: '5px',
  },
  contenido: {
    maxWidth: '860px',
    margin: '0 auto',
    padding: '2rem 2rem 2rem',
  },
  seccion: {
    marginBottom: '3rem',
    scrollMarginTop: '1rem',
  },

  // Bienvenida banner
  bienvenidaBanner: {
    background: 'linear-gradient(135deg, #1e3a8a 0%, #2563EB 50%, #3b82f6 100%)',
    borderRadius: '14px',
    padding: '2rem 2rem',
    marginBottom: '1.5rem',
    color: '#fff',
  },
  bienvenidaTexto: {},
  bienvenidaTitulo: {
    margin: '0 0 0.625rem',
    fontSize: '1.6rem',
    fontWeight: 800,
    color: '#fff',
  },
  bienvenidaDesc: {
    margin: '0 0 1rem',
    color: '#bfdbfe',
    fontSize: '0.9rem',
    lineHeight: 1.6,
    maxWidth: '620px',
  },
  pilasServicio: { display: 'flex', gap: '0.5rem', flexWrap: 'wrap' },
  chipServicio: {
    background: 'rgba(255,255,255,0.15)',
    border: '1px solid rgba(255,255,255,0.25)',
    borderRadius: '20px',
    padding: '0.3rem 0.875rem',
    fontSize: '0.8rem',
    color: '#fff',
    fontWeight: 500,
  },

  // Info cards
  infoCard: {
    background: '#fff',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    padding: '1.25rem 1.5rem',
    marginBottom: '1rem',
  },
  infoCardTitulo: {
    margin: '0 0 0.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#1e293b',
  },
  infoCardDesc: {
    margin: '0 0 0.75rem',
    color: '#475569',
    fontSize: '0.875rem',
    lineHeight: 1.6,
  },
  dosColumnas: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  ambienteTag: {
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    marginBottom: '0.35rem',
  },
  gridServicios: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '0.75rem',
  },
  servicioChip: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '0.75rem',
    padding: '0.875rem',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    background: '#f8fafc',
  },
  servicioIcono: { fontSize: '1.4rem', lineHeight: 1 },
  servicioNombre: { fontWeight: 700, color: '#1e293b', fontSize: '0.875rem', marginBottom: '0.2rem' },
  servicioDesc: { color: '#64748b', fontSize: '0.78rem', lineHeight: 1.4 },

  // Tabla autenticación
  tablaInfo: { marginTop: '0.75rem' },
  tablaInfoFila: {
    display: 'flex',
    gap: '1rem',
    padding: '0.625rem 0',
    borderBottom: '1px solid #f1f5f9',
    alignItems: 'flex-start',
  },
  tablaInfoCelda: { minWidth: '140px' },
  tablaInfoTexto: { color: '#475569', fontSize: '0.845rem', lineHeight: 1.5 },

  inlineCode: {
    fontFamily: 'monospace',
    fontSize: '0.8rem',
    background: '#f1f5f9',
    color: '#1d4ed8',
    padding: '0.1rem 0.35rem',
    borderRadius: '4px',
  },

  // Tabla errores / planes
  tablaErrores: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.83rem',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  th: {
    background: '#f1f5f9',
    padding: '0.55rem 0.875rem',
    textAlign: 'left',
    fontWeight: 600,
    color: '#475569',
    borderBottom: '1px solid #e2e8f0',
    fontSize: '0.78rem',
  },
  tr: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '0.55rem 0.875rem', color: '#374151', verticalAlign: 'middle' },
  tdMono: {
    padding: '0.55rem 0.875rem',
    fontFamily: 'monospace',
    fontSize: '0.79rem',
    color: '#1d4ed8',
    verticalAlign: 'middle',
  },
  badgeVerde:   { background: '#dcfce7', color: '#15803d', padding: '0.2rem 0.55rem', borderRadius: '5px', fontWeight: 700, fontSize: '0.78rem' },
  badgeAmarillo:{ background: '#fef9c3', color: '#a16207', padding: '0.2rem 0.55rem', borderRadius: '5px', fontWeight: 700, fontSize: '0.78rem' },
  badgeNaranja: { background: '#ffedd5', color: '#c2410c', padding: '0.2rem 0.55rem', borderRadius: '5px', fontWeight: 700, fontSize: '0.78rem' },
  badgeRojo:    { background: '#fee2e2', color: '#b91c1c', padding: '0.2rem 0.55rem', borderRadius: '5px', fontWeight: 700, fontSize: '0.78rem' },

  // Templates
  templateFila: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1rem',
    padding: '0.625rem 0',
    borderBottom: '1px solid #f1f5f9',
  },
  templateCodigo: {
    fontFamily: 'monospace',
    fontSize: '0.8rem',
    color: '#7c3aed',
    background: '#faf5ff',
    border: '1px solid #e9d5ff',
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    minWidth: '180px',
    display: 'inline-block',
  },
  templateVars: { display: 'flex', flexWrap: 'wrap', gap: '0.375rem' },
  varChip: {
    fontFamily: 'monospace',
    fontSize: '0.75rem',
    background: '#f0f9ff',
    color: '#0369a1',
    border: '1px solid #bae6fd',
    padding: '0.15rem 0.45rem',
    borderRadius: '4px',
  },
};
