import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { serviciosService } from '../services/api';
import Layout from '../components/Layout';

export default function ServicioSms() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({ defaultValues: { modo: 'inline' } });
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);
  const modo = watch('modo');

  const onSubmit = async (data) => {
    setLoading(true);
    setResultado(null);
    const payload = { to: data.to };
    if (data.modo === 'template') {
      payload.template = data.template;
      payload.variables = {};
      if (data.variables) {
        data.variables.split('\n').forEach(line => {
          const [k, ...v] = line.split(':');
          if (k && v.length) payload.variables[k.trim()] = v.join(':').trim();
        });
      }
    } else {
      payload.mensaje = data.mensaje;
    }

    try {
      const res = await serviciosService.enviarSms(payload);
      setResultado(res.data);
      toast.success('SMS enviado correctamente.');
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al enviar SMS.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout titulo="Envío de SMS" subtitulo="Envía mensajes de texto vía Infobip">
      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <div style={styles.campo}>
          <label style={styles.label}>Destinatario</label>
          <input style={styles.input} placeholder="+51999999999"
            {...register('to', { required: 'El destinatario es obligatorio' })} />
          {errors.to && <span style={styles.error}>{errors.to.message}</span>}
        </div>

        <div style={styles.campo}>
          <label style={styles.label}>Modo</label>
          <div style={styles.modoFila}>
            <label style={styles.modoOpcion}>
              <input type="radio" value="inline" {...register('modo')} />
              Mensaje directo
            </label>
            <label style={styles.modoOpcion}>
              <input type="radio" value="template" {...register('modo')} />
              Usar template
            </label>
          </div>
        </div>

        {modo === 'inline' ? (
          <div style={styles.campo}>
            <label style={styles.label}>Mensaje</label>
            <textarea style={styles.textarea} rows={3} placeholder="Escribe tu mensaje..."
              {...register('mensaje', { required: 'El mensaje es obligatorio' })} />
            {errors.mensaje && <span style={styles.error}>{errors.mensaje.message}</span>}
          </div>
        ) : (
          <>
            <div style={styles.campo}>
              <label style={styles.label}>Código de template</label>
              <input style={styles.input} placeholder="OTP"
                {...register('template', { required: 'El código de template es obligatorio' })} />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Variables (una por línea: clave: valor)</label>
              <textarea style={styles.textarea} rows={4} placeholder={'code: 1234\nminutes: 5\nbrand_app_name: Extech'}
                {...register('variables')} />
            </div>
          </>
        )}

        <button type="submit" style={styles.boton} disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar SMS'}
        </button>
      </form>

      {resultado?.ok && (
        <div style={styles.exitoso}>
          ✅ SMS enviado — Referencia: <code>{resultado.referencia}</code>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  campo: { display: 'flex', flexDirection: 'column', gap: '0.4rem' },
  label: { fontWeight: 600, color: '#374151', fontSize: '0.875rem' },
  input: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '0.95rem', maxWidth: '360px' },
  textarea: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '0.95rem', resize: 'vertical', fontFamily: 'system-ui' },
  modoFila: { display: 'flex', gap: '1.5rem' },
  modoOpcion: { display: 'flex', alignItems: 'center', gap: '0.4rem',
    cursor: 'pointer', fontSize: '0.9rem' },
  boton: { padding: '0.75rem 2rem', background: '#2563EB', color: '#fff',
    border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer',
    alignSelf: 'flex-start' },
  error: { color: '#ef4444', fontSize: '0.8rem' },
  exitoso: { background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px',
    padding: '1rem', marginTop: '1rem', color: '#15803d' },
};
