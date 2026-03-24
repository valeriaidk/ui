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

    // Construir payload alineado con el contrato del backend (SmsRequest):
    //   mode   → "INLINE" o "TEMPLATE" (mayúsculas, requerido)
    //   to     → número de teléfono
    //   message → texto del SMS (modo INLINE)
    //   template → { channel: "SMS", code: "OTP" } (modo TEMPLATE)
    //   variables → mapa clave-valor (modo TEMPLATE)
    const payload = {
      to:   data.to,
      mode: data.modo === 'template' ? 'TEMPLATE' : 'INLINE',
    };

    if (data.modo === 'template') {
      payload.template = { channel: 'SMS', code: data.template };
      payload.variables = {};
      if (data.variables) {
        data.variables.split('\n').forEach(line => {
          const [k, ...v] = line.split(':');
          if (k && v.length) payload.variables[k.trim()] = v.join(':').trim();
        });
      }
    } else {
      // "message" (inglés) — contrato del backend SmsRequest.message
      payload.message = data.mensaje;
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
          <input
            style={errors.to ? { ...styles.input, borderColor: '#ef4444' } : styles.input}
            placeholder="+51999999999"
            {...register('to', { required: 'El destinatario es obligatorio' })}
          />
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
            <textarea
              style={styles.textarea}
              rows={3}
              placeholder="Escribe tu mensaje..."
              {...register('mensaje', { required: 'El mensaje es obligatorio' })}
            />
            {errors.mensaje && <span style={styles.error}>{errors.mensaje.message}</span>}
          </div>
        ) : (
          <>
            <div style={styles.campo}>
              <label style={styles.label}>Código de template</label>
              <input
                style={styles.input}
                placeholder="OTP"
                {...register('template', { required: 'El código de template es obligatorio' })}
              />
              {errors.template && <span style={styles.error}>{errors.template.message}</span>}
            </div>
            <div style={styles.campo}>
              <label style={styles.label}>Variables (una por línea: clave: valor)</label>
              <textarea
                style={styles.textarea}
                rows={4}
                placeholder={'code: 1234\nminutes: 5\nbrand_app_name: Extech'}
                {...register('variables')}
              />
            </div>
          </>
        )}

        <button type="submit" style={styles.boton} disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar SMS'}
        </button>
      </form>

      {resultado?.ok && resultado?.data && (
        <div style={styles.exitoso}>
          <p style={{ margin: '0 0 0.75rem', fontWeight: 700, color: '#15803d' }}>
            ✅ SMS enviado correctamente
          </p>
          <CampoResultado label="Message ID"   valor={resultado.data.messageId} />
          <CampoResultado label="Destinatario" valor={resultado.data.to} />
          <CampoResultado label="Estado"       valor={resultado.data.statusName} />
          <CampoResultado label="Descripción"  valor={resultado.data.statusDescription} />
          <CampoResultado label="Plan"         valor={resultado.plan} />
          <CampoResultado
            label="Consumo"
            valor={
              resultado.limiteMaximo
                ? `${resultado.consumoActual} / ${resultado.limiteMaximo}`
                : String(resultado.consumoActual ?? '—')
            }
          />
        </div>
      )}
    </Layout>
  );
}

function CampoResultado({ label, valor }) {
  return (
    <div style={{ display: 'flex', borderBottom: '1px solid #d1fae5', padding: '0.5rem 0' }}>
      <span style={{ width: '140px', fontWeight: 600, color: '#166534', fontSize: '0.85rem' }}>{label}</span>
      <span style={{ color: '#1e293b', fontSize: '0.9rem' }}>{valor || '—'}</span>
    </div>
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
    padding: '1rem', marginTop: '1rem' },
};
