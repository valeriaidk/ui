import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ titulo, subtitulo, children }) {
  const { usuario, logout } = useAuth();

  return (
    <div style={styles.pagina}>
      <header style={styles.header}>
        <Link to="/dashboard" style={styles.logo}>⚡ Extech Utilitarios</Link>
        <nav style={styles.nav}>
          <Link to="/servicios/reniec" style={styles.navLink}>RENIEC</Link>
          <Link to="/servicios/sunat" style={styles.navLink}>SUNAT</Link>
          <Link to="/servicios/sms" style={styles.navLink}>SMS</Link>
          <Link to="/servicios/correo" style={styles.navLink}>Correo</Link>
          <Link to="/docs" style={styles.navLinkDocs}>📄 API Docs</Link>
        </nav>
        <div style={styles.usuario}>
          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
            {usuario?.nombre}
          </span>
          <button style={styles.botonSalir} onClick={logout}>Salir</button>
        </div>
      </header>

      <main style={styles.main}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div>
              <h2 style={styles.titulo}>{titulo}</h2>
              {subtitulo && <p style={styles.subtitulo}>{subtitulo}</p>}
            </div>
            <Link to="/dashboard" style={styles.volver}>← Dashboard</Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}

const styles = {
  pagina: { minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, sans-serif' },
  header: { background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '0.75rem 2rem',
    display: 'flex', alignItems: 'center', gap: '2rem' },
  logo: { fontWeight: 700, color: '#2563EB', textDecoration: 'none', fontSize: '1.1rem',
    whiteSpace: 'nowrap' },
  nav: { display: 'flex', gap: '1.25rem', flex: 1 },
  navLink: { color: '#374151', textDecoration: 'none', fontWeight: 500, fontSize: '0.9rem' },
  navLinkDocs: { color: '#2563EB', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem',
    background: '#eff6ff', padding: '0.25rem 0.75rem', borderRadius: '20px',
    border: '1px solid #bfdbfe' },
  usuario: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  botonSalir: { padding: '0.35rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '6px', background: 'none', cursor: 'pointer', color: '#64748b', fontSize: '0.875rem' },
  main: { maxWidth: '800px', margin: '2rem auto', padding: '0 1rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '2rem',
    boxShadow: '0 1px 8px rgba(0,0,0,0.07)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #f1f5f9' },
  titulo: { margin: 0, color: '#1e293b', fontSize: '1.3rem' },
  subtitulo: { margin: '0.25rem 0 0', color: '#64748b', fontSize: '0.875rem' },
  volver: { color: '#2563EB', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500 },
};
