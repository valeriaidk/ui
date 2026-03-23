import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await authService.login(data);
      login(res.data);
      toast.success('Bienvenido, ' + res.data.usuario.nombre);
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al iniciar sesión.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.titulo}>Extech Utilitarios</h1>
        <p style={styles.subtitulo}>Inicia sesión en tu cuenta</p>

        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          <div style={styles.campo}>
            <label style={styles.label}>Correo electrónico</label>
            <input
              type="email"
              style={errors.email ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="usuario@empresa.com"
              {...register('email', {
                required: 'El correo es obligatorio',
                pattern: { value: /\S+@\S+\.\S+/, message: 'Correo inválido' }
              })}
            />
            {errors.email && <span style={styles.error}>{errors.email.message}</span>}
          </div>

          <div style={styles.campo}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              style={errors.password ? { ...styles.input, ...styles.inputError } : styles.input}
              placeholder="••••••••"
              {...register('password', { required: 'La contraseña es obligatoria' })}
            />
            {errors.password && <span style={styles.error}>{errors.password.message}</span>}
          </div>

          <button type="submit" style={styles.boton} disabled={loading}>
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <p style={styles.link}>
          ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', background: '#f1f5f9' },
  card: { background: '#fff', padding: '2.5rem', borderRadius: '12px',
    boxShadow: '0 4px 24px rgba(0,0,0,0.08)', width: '100%', maxWidth: '420px' },
  titulo: { textAlign: 'center', color: '#2563EB', margin: '0 0 0.25rem' },
  subtitulo: { textAlign: 'center', color: '#64748b', marginBottom: '2rem', fontSize: '0.95rem' },
  form: { display: 'flex', flexDirection: 'column', gap: '1.25rem' },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: { fontSize: '0.875rem', fontWeight: 600, color: '#374151' },
  input: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '0.95rem', outline: 'none',
    transition: 'border-color 0.2s' },
  inputError: { borderColor: '#ef4444' },
  error: { fontSize: '0.8rem', color: '#ef4444' },
  boton: { padding: '0.75rem', background: '#2563EB', color: '#fff',
    border: 'none', borderRadius: '8px', fontSize: '1rem',
    fontWeight: 600, cursor: 'pointer', marginTop: '0.5rem' },
  link: { textAlign: 'center', marginTop: '1.25rem', fontSize: '0.875rem', color: '#64748b' },
};
