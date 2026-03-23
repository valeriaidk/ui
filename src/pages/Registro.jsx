import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { authService } from '../services/api';

export default function Registro() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [apiKeyMostrado, setApiKeyMostrado] = useState(null);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authService.registro(data);
      const apiKey = res.data.apiKey;
      // Mostrar API Key al usuario — solo se muestra una vez en pantalla
      setApiKeyMostrado(apiKey);
      // Guardar en localStorage para que Dashboard pueda mostrarlo con "Ver API Key"
      // después del primer login. Si se pierde o regenera, este valor se sobreescribe.
      if (apiKey) localStorage.setItem('apiKey', apiKey);
      toast.success('¡Registro exitoso! Guarda tu API Key.');
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error en el registro.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (apiKeyMostrado) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h2 style={styles.titulo}>🎉 Registro exitoso</h2>
          <div style={styles.alertaApiKey}>
            <p style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
              ⚠️ Guarda tu API Key ahora. No se mostrará nuevamente.
            </p>
            <code style={styles.codigoApiKey}>{apiKeyMostrado}</code>
            <button
              onClick={() => { navigator.clipboard.writeText(apiKeyMostrado);
                toast.info('API Key copiado al portapapeles.'); }}
              style={styles.botonCopiar}
            >
              Copiar API Key
            </button>
          </div>
          <button style={styles.boton} onClick={() => navigate('/login')}>
            Ir al login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.titulo}>Crear cuenta</h1>
        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          <div style={styles.fila}>
            <Campo label="Nombre" error={errors.nombre}>
              <input style={styles.input} placeholder="Juan"
                {...register('nombre', { required: 'El nombre es obligatorio' })} />
            </Campo>
            <Campo label="Apellido" error={errors.apellido}>
              <input style={styles.input} placeholder="Pérez"
                {...register('apellido', { required: 'El apellido es obligatorio' })} />
            </Campo>
          </div>

          <Campo label="Correo electrónico" error={errors.email}>
            <input type="email" style={styles.input} placeholder="usuario@empresa.com"
              {...register('email', {
                required: 'El correo es obligatorio',
                pattern: { value: /\S+@\S+\.\S+/, message: 'Correo inválido' }
              })} />
          </Campo>

          <Campo label="Contraseña" error={errors.password}>
            <input type="password" style={styles.input} placeholder="Mínimo 8 caracteres"
              {...register('password', {
                required: 'La contraseña es obligatoria',
                minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                validate: {
                  mayuscula: v => /[A-Z]/.test(v) || 'Debe tener al menos una mayúscula',
                  numero: v => /[0-9]/.test(v) || 'Debe tener al menos un número',
                }
              })} />
          </Campo>

          <Campo label="Teléfono (opcional)" error={errors.telefono}>
            <input style={styles.input} placeholder="+51999999999"
              {...register('telefono')} />
          </Campo>

          <button type="submit" style={styles.boton} disabled={loading}>
            {loading ? 'Registrando...' : 'Crear cuenta'}
          </button>
        </form>

        <p style={styles.link}>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}

function Campo({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
      <label style={{ fontSize: '0.875rem', fontWeight: 600, color: '#374151' }}>{label}</label>
      {children}
      {error && <span style={{ fontSize: '0.8rem', color: '#ef4444' }}>{error.message}</span>}
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: '#f1f5f9', padding: '2rem 1rem' },
  card: { background: '#fff', padding: '2.5rem', borderRadius: '12px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)', width: '100%', maxWidth: '520px' },
  titulo: { textAlign: 'center', color: '#2563EB', marginBottom: '1.5rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  fila: { display: 'flex', gap: '1rem' },
  input: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '0.95rem', width: '100%', boxSizing: 'border-box' },
  boton: { padding: '0.75rem', background: '#2563EB', color: '#fff',
    border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: 600,
    cursor: 'pointer', marginTop: '0.5rem' },
  botonCopiar: { padding: '0.5rem 1rem', background: '#1d4ed8', color: '#fff',
    border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: '0.75rem' },
  link: { textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: '#64748b' },
  alertaApiKey: { background: '#fef3c7', border: '1.5px solid #f59e0b', borderRadius: '8px',
    padding: '1.25rem', marginBottom: '1.5rem' },
  codigoApiKey: { display: 'block', background: '#fff', border: '1px solid #d1d5db',
    borderRadius: '6px', padding: '0.625rem', fontFamily: 'monospace',
    wordBreak: 'break-all', fontSize: '0.875rem', marginTop: '0.5rem' },
};
