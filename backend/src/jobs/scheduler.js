import cron from 'node-cron'
import { Op } from 'sequelize'
import { Comunicacion } from '../models/Comunicacion.js'
import { Alumno, Usuario } from '../models/index.js'
import { sendWhatsAppText } from '../services/whatsappService.js'

function normalize(phone){ return phone?.startsWith('+') ? phone : (phone? '+'+String(phone).replace(/\D/g,'') : null) }

export function initScheduler(){
  const enabled = String(process.env.SCHEDULER_ENABLED||'false').toLowerCase() === 'true'
  if(!enabled) return

  // cada minuto: enviar programados vencidos y cumpleaños
  cron.schedule('* * * * *', async ()=>{
    const pendientes = await Comunicacion.findAll({
      where: { estado: 'PROGRAMADO', programado_para: { [Op.lte]: new Date() } }
    })

    for(const c of pendientes){
      if(c.alcance === 'CUMPLE'){
        const now = new Date()
        const mm = String(now.getMonth()+1).padStart(2,'0')
        const dd = String(now.getDate()).padStart(2,'0')
        const alumnos = await Alumno.findAll({ include: [{ model: Usuario, as: 'Usuario' }] })
        const cumple = alumnos.filter(a => (a.fecha_nacimiento || '').slice(5,10) === `${mm}-${dd}`)
        for(const a of cumple){
          try{
            const phone = normalize(a?.Usuario?.telefono)
            if(!phone) throw new Error('Alumno sin teléfono válido')
            const s = await sendWhatsAppText({ to: phone, text: c.contenido })
            await Comunicacion.create({ alumno_id: a.id, alcance: 'CUMPLE', canal: 'WHATSAPP', contenido: c.contenido, estado: 'ENVIADO', proveedor: s.provider, proveedor_msg_id: s.id, enviado_at: new Date() })
          }catch(e){
            await Comunicacion.create({ alumno_id: a.id, alcance: 'CUMPLE', canal: 'WHATSAPP', contenido: c.contenido, estado: 'ERROR', error: e.message })
          }
        }
        c.estado = 'ENVIADO'; await c.save()
      }else{
        try{
          const a = await Alumno.findByPk(c.alumno_id, { include: [{ model: Usuario, as: 'Usuario' }] })
          const phone = normalize(a?.Usuario?.telefono)
          if(!phone) throw new Error('Alumno sin teléfono válido')
          const s = await sendWhatsAppText({ to: phone, text: c.contenido })
          c.estado='ENVIADO'; c.proveedor=s.provider; c.proveedor_msg_id=s.id; c.enviado_at=new Date(); await c.save()
        }catch(e){
          c.estado='ERROR'; c.error=e.message; await c.save()
        }
      }
    }
  })
}
