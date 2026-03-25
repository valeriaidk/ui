/**
 * Barra de navegación lateral del portal de documentación.
 * Muestra secciones y endpoints como árbol colapsable.
 */
export default function DocsSidebar({ secciones, seccionActiva, onNavegar }) {
  const navItems = [
    {
      id: 'bienvenida',
      label: '👋 Bienvenida',
      hijos: [],
    },
    {
      id: 'autenticacion',
      label: '🔑 Autenticación',
      hijos: [],
    },
    ...secciones.map(s => ({
      id: s.id,
      label: `${s.icono} ${s.titulo}`,
      hijos: s.endpoints.map(e => ({ id: e.id, label: e.nombre })),
    })),
    {
      id: 'errores',
      label: '⚠️ Errores',
      hijos: [],
    },
    {
      id: 'planes',
      label: '📊 Planes y Límites',
      hijos: [],
    },
  ];

  const scrollA = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    onNavegar?.(id);
  };

  return (
    <aside style={s.aside}>
      {/* Logo */}
      <div style={s.logoBox}>
        <span style={s.logoBolt}>⚡</span>
        <div>
          <div style={s.logoNombre}>Extech API</div>
          <div style={s.logoVersion}>v1.0 · Referencia</div>
        </div>
      </div>

      {/* Navegación */}
      <nav style={s.nav}>
        {navItems.map(item => (
          <div key={item.id} style={s.grupo}>
            <button
              onClick={() => scrollA(item.id)}
              style={{
                ...s.itemPrincipal,
                ...(seccionActiva === item.id ? s.itemActivo : {}),
              }}
            >
              {item.label}
            </button>

            {/* Sub-items (endpoints) */}
            {item.hijos.map(hijo => (
              <button
                key={hijo.id}
                onClick={() => scrollA(hijo.id)}
                style={{
                  ...s.itemHijo,
                  ...(seccionActiva === hijo.id ? s.itemHijoActivo : {}),
                }}
              >
                {hijo.label}
              </button>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={s.footer}>
        <div style={s.footerLinea}>Base URL</div>
        <code style={s.footerCodigo}>localhost:8080/api/v1</code>
      </div>
    </aside>
  );
}

const s = {
  aside: {
    width: '248px',
    minWidth: '248px',
    background: '#fff',
    borderRight: '1px solid #e2e8f0',
    height: '100vh',
    position: 'sticky',
    top: 0,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
  logoBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.625rem',
    padding: '1.1rem 1.25rem',
    borderBottom: '1px solid #f1f5f9',
  },
  logoBolt: { fontSize: '1.4rem' },
  logoNombre: { fontWeight: 700, color: '#1e293b', fontSize: '0.95rem' },
  logoVersion: { fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.1rem' },
  nav: {
    padding: '0.75rem 0',
    flex: 1,
  },
  grupo: { marginBottom: '0.125rem' },
  itemPrincipal: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    background: 'none',
    border: 'none',
    padding: '0.45rem 1.25rem',
    fontSize: '0.855rem',
    fontWeight: 500,
    color: '#374151',
    cursor: 'pointer',
    borderRadius: 0,
    transition: 'background 0.1s',
  },
  itemActivo: {
    background: '#eff6ff',
    color: '#2563EB',
    fontWeight: 600,
    borderLeft: '3px solid #2563EB',
    paddingLeft: 'calc(1.25rem - 3px)',
  },
  itemHijo: {
    display: 'block',
    width: '100%',
    textAlign: 'left',
    background: 'none',
    border: 'none',
    padding: '0.35rem 1.25rem 0.35rem 2.5rem',
    fontSize: '0.8rem',
    color: '#64748b',
    cursor: 'pointer',
    transition: 'background 0.1s',
  },
  itemHijoActivo: {
    color: '#2563EB',
    background: '#f0f7ff',
    fontWeight: 500,
  },
  footer: {
    padding: '0.875rem 1.25rem',
    borderTop: '1px solid #f1f5f9',
    marginTop: 'auto',
  },
  footerLinea: {
    fontSize: '0.68rem',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: '0.3rem',
  },
  footerCodigo: {
    fontSize: '0.72rem',
    color: '#475569',
    fontFamily: 'monospace',
    display: 'block',
    wordBreak: 'break-all',
  },
};
