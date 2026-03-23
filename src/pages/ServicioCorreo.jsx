import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { serviciosService } from '../services/api';
import Layout from '../components/Layout';

export default function ServicioCorreo() {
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
      payload.asunto = data.asunto;
      payload.cuerpoHtml = data.cuerpoHtml;
      payload.cuerpoTexto = data.cuerpoTexto;
    }

    try {
      const res = await serviciosService.enviarCorreo(payload);
      setResultado(res.data);
      toast.success('Correo enviado correctamente.');
    } catch (err) {
      toast.error(err.response?.data?.mensaje || 'Error al enviar correo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout titulo="Envío de Correo" subtitulo="Envía correos electrónicos vía SMTP">
      <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
        <div style={styles.campo}>
          <label style={styles.label}>Destinatario</label>
          <input type="email" style={styles.input} placeholder="usuario@empresa.com"
            {...register('to', {
              required: 'El destinatario es obligatorio',
              pattern: { value: /\S+@\S+\.\S+/, message: 'Correo inválido' }
            })} />
          {errors.to && <span style={styles.error}>{errors.to.message}</span>}
        </div>

        <div style={styles.campo}>
          <label style={styles.label}>Modo</label>
          <div style={styles.modoFila}>
            <label style={styles.modoOpcion}>
              <input type="radio" value="inline" {...register('modo')} /> Contenido directo
            </label>
            <label style={styles.modoOpcion}>
              <input type="radio" value="template" {...register('modo')} /> Usar template
            </label>
          </div>
        </div>

        {modo === 'inline' ? (
          <>
            <div style={styles.campo}>
              <label style={styles.label}>Asunto</label>
              <input style={styles.input} placeholder="Asunto del correo"
                {...register('asunto', { required: 'El asunto es obligatorio' })} />
              {errors.asunto && <span style={styles.error}>{errors.asunto.message}</span>}
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Cuerpo HTML</label>
              <textarea style={styles.textarea} rows={6}
                placeholder="<p>Hola, este es un mensaje de prueba.</p>"
                {...register('cuerpoHtml', { required: 'El cuerpo HTML es obligatorio' })} />
              {errors.cuerpoHtml && <span style={styles.error}>{errors.cuerpoHtml.message}</span>}
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Cuerpo texto plano (fallback, opcional)</label>
              <textarea style={styles.textarea} rows={3}
                placeholder="Hola, este es un mensaje de prueba."
                {...register('cuerpoTexto')} />
            </div>
          </>
        ) : (
          <>
            <div style={styles.campo}>
              <label style={styles.label}>Código de template</label>
              <input style={styles.input} placeholder="OTP, BIENVENIDA, etc."
                {...register('template', { required: 'El código es obligatorio' })} />
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Variables (una por línea: clave: valor)</label>
              <textarea style={styles.textarea} rows={5}
                placeholder={'code: 483921\nminutes: 10\nbrand_app_name: Extech\nbrand_support_email: soporte@extech.pe'}
                {...register('variables')} />
            </div>
          </>
        )}

        <button type="submit" style={styles.boton} disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar Correo'}
        </button>
      </form>

      {resultado?.ok && (
        <div style={styles.exitoso}>
          ✅ Correo enviado correctamente — Referencia: <code>{resultado.referencia}</code>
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
    borderRadius: '8px', fontSize: '0.95rem', maxWidth: '400px' },
  textarea: { padding: '0.625rem 0.875rem', border: '1.5px solid #d1d5db',
    borderRadius: '8px', fontSize: '0.875rem', resize: 'vertical', fontFamily: 'monospace' },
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
