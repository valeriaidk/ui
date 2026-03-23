import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { serviciosService } from '../services/api';
import Layout from '../components/Layout';

export default function ServicioSunat() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async ({ ruc }) => {
    setLoading(true);
    setResultado(null);
    try {
      const res = await serviciosService.consultarRuc(ruc);
      setResultado(res.data);
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al consultar.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout titulo="Consulta SUNAT" subtitulo="Busca datos de un contribuyente por su RUC">
      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <div style={styles.campo}>
          <label style={styles.label}>Número de RUC</label>
          <div style={styles.fila}>
            <input
              style={errors.ruc ? { ...styles.input, borderColor: '#ef4444' } : styles.input}
              placeholder="20100070970"
              maxLength={11}
              {...register('ruc', {
                required: 'El RUC es obligatorio',
                pattern: {
                  value: /^(10|20)[0-9]{9}$/,
                  message: 'El RUC debe tener 11 dígitos y comenzar con 10 o 20'
                }
              })}
            />
            <button type="submit" style={styles.boton} disabled={loading}>
              {loading ? 'Consultando...' : 'Consultar'}
            </button>
          </div>
          {errors.ruc && <span style={styles.error}>{errors.ruc.message}</span>}
        </div>
      </form>

      {resultado?.ok && (
        <div style={styles.resultado}>
          <h3 style={styles.resultadoTitulo}>Resultado</h3>
          {Object.entries({
            RUC: resultado.data.ruc,
            'Razón Social': resultado.data.razonSocial,
            Estado: resultado.data.estado,
            Condición: resultado.data.condicion,
            Dirección: resultado.data.direccion,
          }).map(([label, valor]) => (
            <div key={label} style={styles.fila2}>
              <span style={styles.campoLabel}>{label}</span>
              <span style={{ color: '#1e293b' }}>{valor || '—'}</span>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}

const styles = {
  form: { marginBottom: '1.5rem' },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  label: { fontWeight: 600, color: '#374151', fontSize: '0.875rem' },
  fila: { display: 'flex', gap: '0.75rem' },
  fila2: { display: 'flex', borderBottom: '1px solid #f1f5f9', padding: '0.75rem 0' },
  input: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '1rem', width: '220px' },
  boton: { padding: '0.625rem 1.5rem', background: '#7c3aed', color: '#fff',
    border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' },
  error: { color: '#ef4444', fontSize: '0.8rem' },
  resultado: { background: '#f8fafc', border: '1px solid #e2e8f0',
    borderRadius: '10px', padding: '1.25rem' },
  resultadoTitulo: { margin: '0 0 0.75rem', color: '#1e293b' },
  campoLabel: { width: '160px', fontWeight: 600, color: '#64748b', fontSize: '0.875rem' },
};
