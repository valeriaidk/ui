import { useState } from 'react';

/**
 * Bloque de código con sintaxis coloreada y botón de copiar.
 * @param {string}  codigo   - Texto a mostrar y copiar
 * @param {string}  lenguaje - 'json' | 'http' | 'text'
 * @param {string}  titulo   - Etiqueta opcional arriba del bloque
 */
export default function CodeBlock({ codigo, lenguaje = 'json', titulo }) {
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      // fallback silencioso
    }
  };

  return (
    <div style={s.wrapper}>
      {titulo && (
        <div style={s.cabecera}>
          <span style={s.etiqueta}>{titulo}</span>
          <button onClick={copiar} style={s.botonCopiar}>
            {copiado ? '✓ Copiado' : '⎘ Copiar'}
          </button>
        </div>
      )}
      {!titulo && (
        <button onClick={copiar} style={s.botonCopiarFlotante}>
          {copiado ? '✓ Copiado' : '⎘ Copiar'}
        </button>
      )}
      <pre style={lenguaje === 'json' ? s.preJson : s.preHttp}>
        <code>{codigo}</code>
      </pre>
    </div>
  );
}

const s = {
  wrapper: {
    position: 'relative',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid #1e293b',
    marginTop: '0.5rem',
  },
  cabecera: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: '#1e293b',
    padding: '0.4rem 0.75rem',
    borderBottom: '1px solid #334155',
  },
  etiqueta: {
    color: '#94a3b8',
    fontSize: '0.72rem',
    fontFamily: 'monospace',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  botonCopiar: {
    background: 'transparent',
    border: '1px solid #334155',
    color: '#94a3b8',
    fontSize: '0.72rem',
    padding: '0.2rem 0.6rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontFamily: 'monospace',
    transition: 'color 0.15s',
  },
  botonCopiarFlotante: {
    position: 'absolute',
    top: '0.5rem',
    right: '0.6rem',
    background: '#1e293b',
    border: '1px solid #334155',
    color: '#94a3b8',
    fontSize: '0.72rem',
    padding: '0.2rem 0.6rem',
    borderRadius: '4px',
    cursor: 'pointer',
    fontFamily: 'monospace',
    zIndex: 1,
  },
  preJson: {
    margin: 0,
    padding: '1rem',
    background: '#0f172a',
    color: '#e2e8f0',
    fontSize: '0.8rem',
    lineHeight: 1.6,
    fontFamily: "'Fira Code', 'Courier New', monospace",
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
  preHttp: {
    margin: 0,
    padding: '1rem',
    background: '#0f172a',
    color: '#7dd3fc',
    fontSize: '0.8rem',
    lineHeight: 1.7,
    fontFamily: "'Fira Code', 'Courier New', monospace",
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
};
