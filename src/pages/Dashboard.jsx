import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { usuarioService } from '../services/api';

export default function Dashboard() {
  const { usuario, logout } = useAuth();
  const [resumen, setResumen] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [apiKeyVisible, setApiKeyVisible] = useState(null);
  const [cargandoApiKey, setCargandoApiKey] = useState(false);
  const [regenerando, setRegenerando] = useState(false);

  useEffect(() => {
    usuarioService.resumenConsumo()
      .then(res => setResumen(res.data))
      .catch(() => {});
    usuarioService.perfil()
      .then(res => setPerfil(res.data))
      .catch(() => {});
  }, []);

  // El API Key es un hash BCrypt one-way: no existe endpoint GET para recuperarlo.
  // El valor plano se almacena en localStorage SOLO al registrarse o al regenerarlo manualmente.
  // Si no está en localStorage significa que el usuario nunca lo guardó: debe regenerar.
  const verApiKey = () => {
    const key = localStorage.getItem('apiKey');
    if (key) {
      setApiKeyVisible(key);
    } else {
      toast.info(
        'El API Key no está disponible en esta sesión. ' +
        'Usa "Regenerar API Key" para obtener uno nuevo.',
        { autoClose: 5000 }
      );
    }
  };

  const regenerarApiKey = async () => {
    if (!window.confirm('¿Estás seguro? El API Key anterior quedará inválido de inmediato.')) return;
    setRegenerando(true);
    try {
      const res = await usuarioService.regenerarApiKey();
      const nuevoKey = res.data.apiKey;
      // Guardar en localStorage para que "Ver API Key" funcione en esta sesión
      localStorage.setItem('apiKey', nuevoKey);
      setApiKeyVisible(nuevoKey);
      toast.success('API Key regenerado. Guarda el nuevo valor.');
    } catch {
      toast.error('No se pudo regenerar el API Key.');
    } finally {
      setRegenerando(false);
    }
  };

  const copiarApiKey = () => {
    if (apiKeyVisible) {
      navigator.clipboard.writeText(apiKeyVisible);
      toast.info('API Key copiado al portapapeles.');
    }
  };

  const porcentajeConsumo = resumen && resumen.limiteMaximo
    ? Math.round((resumen.consumoActual / resumen.limiteMaximo) * 100)
    : 0;

  return (
    <div style={styles.pagina}>
      {/* Header */}
      <header style={styles.header}>
        <div style={styles.headerLogo}>
          <span style={styles.logoTexto}>⚡ Extech Utilitarios</span>
          <Link to="/docs" style={styles.navDocs}>📄 API Docs</Link>
        </div>
        <div style={styles.headerUsuario}>
          <span style={styles.nombreUsuario}>
            {usuario?.nombre} {usuario?.apellido}
          </span>
          <button style={styles.botonLogout} onClick={logout}>Salir</button>
        </div>
      </header>

      <main style={styles.main}>
        {/* Tarjetas de resumen */}
        <div style={styles.tarjetas}>
          <Tarjeta titulo="Plan Activo" valor={resumen?.plan || usuario?.plan?.nombre || 'FREE'}
            color="#2563EB" />
          <Tarjeta titulo="Consumos este mes" valor={resumen?.consumoActual ?? '—'}
            color="#7c3aed" />
          {resumen?.limiteMaximo && (
            <Tarjeta titulo="Límite mensual" valor={resumen.limiteMaximo} color="#0891b2" />
          )}
        </div>

        {/* Barra de progreso */}
        {resumen?.limiteMaximo && (
          <div style={styles.seccion}>
            <h3 style={styles.seccionTitulo}>Uso del plan</h3>
            <div style={styles.barraContenedor}>
              <div style={{ ...styles.barraRelleno,
                width: `${Math.min(porcentajeConsumo, 100)}%`,
                background: porcentajeConsumo >= 90 ? '#ef4444'
                  : porcentajeConsumo >= 70 ? '#f59e0b' : '#2563EB' }} />
            </div>
            <p style={styles.barraTexto}>
              {resumen.consumoActual} / {resumen.limiteMaximo} consumos ({porcentajeConsumo}%)
            </p>
          </div>
        )}

        {/* API Key */}
        <div style={styles.seccion}>
          <h3 style={styles.seccionTitulo}>API Key</h3>
          <p style={styles.seccionDesc}>
            Usa este API Key en el header <code>X-API-Key</code> para consumir servicios.
          </p>

          {apiKeyVisible ? (
            <div style={styles.apiKeyBloque}>
              <code style={styles.apiKeyCodigo}>{apiKeyVisible}</code>
              <div style={styles.apiKeyBotones}>
                <button style={styles.botonSecundario} onClick={copiarApiKey}>Copiar</button>
                <button style={{ ...styles.botonSecundario, color: '#ef4444', borderColor: '#ef4444' }}
                  onClick={() => setApiKeyVisible(null)}>Ocultar</button>
              </div>
            </div>
          ) : (
            <button style={styles.botonPrimario} onClick={verApiKey} disabled={cargandoApiKey}>
              {cargandoApiKey ? 'Cargando...' : 'Ver API Key'}
            </button>
          )}

          <button
            style={{ ...styles.botonSecundario, marginTop: '0.75rem', color: '#dc2626', borderColor: '#dc2626' }}
            onClick={regenerarApiKey}
            disabled={regenerando}
          >
            {regenerando ? 'Regenerando...' : '⚠️ Regenerar API Key'}
          </button>
        </div>

        {/*
        ── Servicios disponibles (comentado temporalmente) ─────────────────
        <div style={styles.seccion}>
          <h3 style={styles.seccionTitulo}>Servicios disponibles</h3>
          <div style={styles.serviciosGrid}>
            <ServicioCard titulo="RENIEC" descripcion="Consulta por DNI" href="/servicios/reniec" icono="🪪" />
            <ServicioCard titulo="SUNAT" descripcion="Consulta por RUC" href="/servicios/sunat" icono="🏢" />
            <ServicioCard titulo="SMS" descripcion="Envío de mensajes" href="/servicios/sms" icono="📱" />
            <ServicioCard titulo="Correo" descripcion="Envío de emails" href="/servicios/correo" icono="📧" />
          </div>
        </div>
        ────────────────────────────────────────────────────────────────── */}

        {/* Información del usuario */}
        <div style={styles.seccion}>
          <h3 style={styles.seccionTitulo}>Información del usuario</h3>
          <div style={styles.infoGrid}>
            <InfoFila etiqueta="Nombre"
              valor={perfil?.nombre || usuario?.nombre || '—'} />
            <InfoFila etiqueta="Apellidos"
              valor={perfil?.apellido || usuario?.apellido || '—'} />
            <InfoFila etiqueta="Correo"
              valor={perfil?.email || usuario?.email || '—'} />
            <InfoFila etiqueta="Usuario ID"
              valor={perfil?.usuarioId || usuario?.usuarioId || '—'} />
            <InfoFila etiqueta="Estado"
              valor={
                perfil?.activo != null
                  ? (perfil.activo === true || perfil.activo === 1 ? 'Activo' : 'Inactivo')
                  : '—'
              }
              destaca={
                perfil?.activo != null
                  ? (perfil.activo === true || perfil.activo === 1)
                  : undefined
              } />
            <InfoFila etiqueta="Fecha de ingreso"
              valor={
                perfil?.fechaRegistro
                  ? (() => {
                      // Tomar solo la parte de fecha (antes de 'T' o espacio)
                      // y reformatear de yyyy-mm-dd a dd/mm/yyyy
                      const solo = String(perfil.fechaRegistro).split('T')[0].split(' ')[0];
                      const [y, m, d] = solo.split('-');
                      return `${d}/${m}/${y}`;
                    })()
                  : '—'
              } />
            <InfoFila etiqueta="Plan actual"
              valor={resumen?.plan || usuario?.plan?.nombre || '—'} />
          </div>
        </div>
      </main>
    </div>
  );
}

function InfoFila({ etiqueta, valor, destaca }) {
  return (
    <div style={styles.infoFila}>
      <span style={styles.infoEtiqueta}>{etiqueta}</span>
      <span style={{
        ...styles.infoValor,
        ...(destaca !== undefined
          ? { color: destaca ? '#16a34a' : '#dc2626', fontWeight: 600 }
          : {})
      }}>
        {valor}
      </span>
    </div>
  );
}

function Tarjeta({ titulo, valor, color }) {
  return (
    <div style={{ ...styles.tarjeta, borderTopColor: color }}>
      <p style={styles.tarjetaTitulo}>{titulo}</p>
      <p style={{ ...styles.tarjetaValor, color }}>{valor}</p>
    </div>
  );
}

// Usar <Link> de React Router en lugar de <a href> para evitar recarga completa
// del navegador al navegar a los servicios. Con <a href>, React se desmontaba
// y remontaba entero en cada click (comportamiento de "reinicio" visible).
function ServicioCard({ titulo, descripcion, href, icono, destaca }) {
  return (
    <Link
      to={href}
      style={{
        ...styles.servicioCard,
        ...(destaca ? styles.servicioCardDestaca : {}),
      }}
    >
      {/* <span style={{ fontSize: '2rem' }}>{icono}</span> */}
      <strong style={destaca ? { color: '#2563EB' } : {}}>{titulo}</strong>
      <span style={{ color: destaca ? '#3b82f6' : '#64748b', fontSize: '0.875rem' }}>
        {descripcion}
      </span>
    </Link>
  );
}

const styles = {
  pagina: { minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif' },
  header: { background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '1rem 2rem',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerLogo: { display: 'flex', alignItems: 'center', gap: '1.25rem' },
  logoTexto: { fontWeight: 700, fontSize: '1.2rem', color: '#2563EB' },
  navDocs: { color: '#2563EB', textDecoration: 'none', fontWeight: 600, fontSize: '0.875rem',
    background: '#eff6ff', padding: '0.25rem 0.75rem', borderRadius: '20px',
    border: '1px solid #bfdbfe' },
  headerUsuario: { display: 'flex', alignItems: 'center', gap: '1rem' },
  nombreUsuario: { fontWeight: 500, color: '#374151' },
  botonLogout: { padding: '0.4rem 1rem', background: 'none', border: '1.5px solid #d1d5db',
    borderRadius: '6px', cursor: 'pointer', color: '#64748b' },
  main: { maxWidth: '960px', margin: '0 auto', padding: '2rem 1rem' },
  tarjetas: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '1rem', marginBottom: '2rem' },
  tarjeta: { background: '#fff', borderRadius: '10px', padding: '1.5rem',
    borderTop: '4px solid', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
  tarjetaTitulo: { margin: 0, fontSize: '0.85rem', color: '#64748b', fontWeight: 500 },
  tarjetaValor: { margin: '0.5rem 0 0', fontSize: '1.75rem', fontWeight: 700 },
  seccion: { background: '#fff', borderRadius: '10px', padding: '1.5rem',
    boxShadow: '0 1px 6px rgba(0,0,0,0.06)', marginBottom: '1.5rem' },
  seccionTitulo: { margin: '0 0 0.5rem', color: '#1e293b', fontSize: '1.05rem' },
  seccionDesc: { color: '#64748b', fontSize: '0.875rem', marginBottom: '1rem' },
  barraContenedor: { height: '12px', background: '#e2e8f0', borderRadius: '99px', overflow: 'hidden' },
  barraRelleno: { height: '100%', borderRadius: '99px', transition: 'width 0.4s' },
  barraTexto: { color: '#64748b', fontSize: '0.85rem', marginTop: '0.5rem' },
  apiKeyBloque: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px',
    padding: '1rem', marginBottom: '0.75rem' },
  apiKeyCodigo: { display: 'block', wordBreak: 'break-all', fontSize: '0.85rem',
    fontFamily: 'monospace', marginBottom: '0.75rem' },
  apiKeyBotones: { display: 'flex', gap: '0.5rem' },
  botonPrimario: { padding: '0.6rem 1.25rem', background: '#2563EB', color: '#fff',
    border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600 },
  botonSecundario: { padding: '0.6rem 1.25rem', background: '#fff', color: '#374151',
    border: '1.5px solid #d1d5db', borderRadius: '8px', cursor: 'pointer' },
  serviciosGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
    gap: '1rem', marginTop: '0.75rem' },
  servicioCard: { display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: '0.4rem', padding: '1.5rem 1rem', background: '#f8fafc',
    border: '1.5px solid #e2e8f0', borderRadius: '10px', textDecoration: 'none',
    color: '#1e293b', fontWeight: 600, transition: 'border-color 0.2s',
    cursor: 'pointer' },
  servicioCardDestaca: { background: '#eff6ff', border: '1.5px solid #bfdbfe' },
  infoGrid: { display: 'flex', flexDirection: 'column', gap: '0' },
  infoFila: { display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '0.75rem 0', borderBottom: '1px solid #f1f5f9' },
  infoEtiqueta: { fontSize: '0.875rem', color: '#64748b', fontWeight: 500 },
  infoValor: { fontSize: '0.9rem', color: '#1e293b', fontWeight: 500, textAlign: 'right',
    maxWidth: '60%', wordBreak: 'break-all' },
};
