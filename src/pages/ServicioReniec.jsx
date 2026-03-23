import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { serviciosService } from '../services/api';
import Layout from '../components/Layout';

export default function ServicioReniec() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async ({ dni }) => {
    setLoading(true);
    setResultado(null);
    try {
      const res = await serviciosService.consultarDni(dni);
      setResultado(res.data);
    } catch (err) {
      const msg = err.response?.data?.mensaje || 'Error al consultar.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout titulo="Consulta RENIEC" subtitulo="Busca datos de una persona por su DNI">
      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <div style={styles.campo}>
          <label style={styles.label}>Número de DNI</label>
          <div style={styles.inputFila}>
            <input
              style={errors.dni ? { ...styles.input, borderColor: '#ef4444' } : styles.input}
              placeholder="12345678"
              maxLength={8}
              {...register('dni', {
                required: 'El DNI es obligatorio',
                pattern: { value: /^[0-9]{8}$/, message: 'El DNI debe tener exactamente 8 dígitos' }
              })}
            />
            <button type="submit" style={styles.boton} disabled={loading}>
              {loading ? 'Consultando...' : 'Consultar'}
            </button>
          </div>
          {errors.dni && <span style={styles.error}>{errors.dni.message}</span>}
        </div>
      </form>

      {resultado?.ok && (
        <div style={styles.resultado}>
          <h3 style={styles.resultadoTitulo}>Resultado</h3>
          <CampoResultado label="DNI" valor={resultado.data.dni} />
          <CampoResultado label="Nombres" valor={resultado.data.nombres} />
          <CampoResultado label="Apellido Paterno" valor={resultado.data.apellidoPaterno} />
          <CampoResultado label="Apellido Materno" valor={resultado.data.apellidoMaterno} />
          <CampoResultado label="Nombre Completo" valor={resultado.data.nombreCompleto} />
        </div>
      )}
    </Layout>
  );
}

function CampoResultado({ label, valor }) {
  return (
    <div style={{ display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '0.75rem 0' }}>
      <span style={{ width: '180px', fontWeight: 600, color: '#64748b', fontSize: '0.875rem' }}>{label}</span>
      <span style={{ color: '#1e293b' }}>{valor || '—'}</span>
    </div>
  );
}

const styles = {
  form: { marginBottom: '1.5rem' },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontWeight: 600, color: '#374151', fontSize: '0.875rem' },
  inputFila: { display: 'flex', gap: '0.75rem' },
  input: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '1rem', width: '200px' },
  boton: { padding: '0.625rem 1.5rem', background: '#2563EB', color: '#fff',
    border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' },
  error: { color: '#ef4444', fontSize: '0.8rem' },
  resultado: { background: '#f8fafc', border: '1px solid #e2e8f0',
    borderRadius: '10px', padding: '1.25rem' },
  resultadoTitulo: { margin: '0 0 0.75rem', color: '#1e293b' },
};
