/* Camada de persistência DEMO. Na versão final, substituir por API HTTPS autenticada. */
const DB=(()=>{
 const prefix='iq_demo_v1_';
 const get=(k,f=[])=>JSON.parse(localStorage.getItem(prefix+k)??JSON.stringify(f));
 const set=(k,v)=>localStorage.setItem(prefix+k,JSON.stringify(v));
 const id=()=>crypto.randomUUID();
 const fields=[['Nome completo','texto'],['Idade','numero'],['Igreja','texto'],['UF','uf'],['Cidade','cidade'],['Telefone','telefone'],['Localização','link']].map(([label,type],i)=>({id:'f'+(i===6?7:i),label,type,required:true,options:''}));
 if(!localStorage.getItem(prefix+'events'))set('events',[
 {id:'reencontro',name:'REENCONTRO COM DEUS 2027',image:'img/reencontro.webp',bannerImage:'img/reencontro.webp',description:'Um tempo de comunhão, oração e transformação na presença de Deus.',open:true,featured:true,call:'REENCONTRO COM DEUS 2027 está terminando as inscrições! Faça sua inscrição agora.',fields,photos:['img/foto-exemplo.svg','img/reencontro.svg']},
 ...[['jovens','CONFERÊNCIA JOVEM'],['mulheres','ENCONTRO DE MULHERES']].map(([id,name])=>({id,name,image:`img/${id}.svg`,bannerImage:'',description:'Evento ilustrativo da Igreja Quadrangular.',open:true,featured:false,call:'',fields:fields.slice(0,3),photos:['img/foto-exemplo.svg']}))]);
 // Migração: mantém imagens, eventos, usuários e inscrições existentes.
 const existing=get('events');
 if(existing.some(e=>!Object.prototype.hasOwnProperty.call(e,'bannerImage'))) {
  set('events',existing.map(e=>Object.prototype.hasOwnProperty.call(e,'bannerImage')?e:{...e,bannerImage:e.image||''}));
 }
 // Migração única: substitui o antigo campo padrão de data pela seção de pagamento.
 if(!localStorage.getItem(prefix+'payment_v1')){
  set('events',get('events').map(e=>({...e,paymentEnabled:true,fields:e.fields.filter(f=>!(f.type==='data' && f.label.trim().toLocaleLowerCase('pt-BR')==='data do pagamento'))})));
  localStorage.setItem(prefix+'payment_v1','1');
 }
 // Datas opcionais: eventos antigos permanecem intactos.
 const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\s+/g,' ').toUpperCase();
 const identity=(values,kind)=>values.find(v=>kind==='cpf'?/\bCPF\b/.test(norm(v.label)): /^(NOME|NOME COMPLETO|NOME DO PARTICIPANTE|NOME DO INSCRITO)$/.test(norm(v.label)))?.value||'';
 const duplicate=r=>get('registrations').some(old=>{
  if(old.eventId!==r.eventId)return false;
  const a=identity(r.values,'cpf').replace(/\D/g,''),b=identity(old.values,'cpf').replace(/\D/g,'');
  if(a&&b)return a===b;
  const n=norm(identity(r.values,'name'));return !!n&&n===norm(identity(old.values,'name'));
 });
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const capacity=e=>Number.isSafeInteger(e?.capacity)&&e.capacity>0?e.capacity:null;
 const count=id=>get('registrations').filter(r=>r.eventId===id).length;
 const isFull=e=>capacity(e)!==null&&count(e.id)>=capacity(e);
 const isOpen=e=>!!e?.open&&(!e.deadline||today()<=e.deadline)&&!isFull(e);
 // Autenticação exclusivamente administrativa, simulada. Na versão final,
 // validar no servidor e usar sessão segura e password_hash/password_verify.
 return {id,isOpen,isFull,capacity,count,duplicate,lookup(name,phone){return get('registrations').filter(r=>norm(identity(r.values,'name'))===norm(name)&&r.values.some(v=>(v.type==='telefone'||/^(TELEFONE|CELULAR|WHATSAPP)$/.test(norm(v.label)))&&String(v.value).replace(/\D/g,'')===phone));},events:()=>get('events'),saveEvent(e){let a=get('events');if(e.featured&&a.filter(x=>x.id!==e.id&&x.featured).length>=3)throw Error('Máximo de três eventos em destaque.');set('events',[...a.filter(x=>x.id!==e.id),e])},deleteEvent(id){set('events',get('events').filter(e=>e.id!==id))},registrations:()=>get('registrations'),register(r){const event=get('events').find(e=>e.id===r.eventId);if(duplicate(r))throw Object.assign(Error('Inscrição duplicada'),{code:'DUPLICATE'});if(isFull(event))throw Object.assign(Error('Vagas esgotadas'),{code:'FULL'});if(!isOpen(event))throw Object.assign(Error('Prazo de inscrições encerradas'),{code:'CLOSED'});const saved={...r,id:id(),created:new Date().toISOString(),checkinToken:event.checkinEnabled?id():null};set('registrations',[...get('registrations'),saved]);return saved},checkin(eventId,token){if(!get('session',null)?.admin)throw Error('Acesso administrativo necessário.');if(!get('events').some(e=>e.id===eventId&&e.checkinEnabled))throw Error('Check-in não habilitado.');const a=get('registrations'),r=a.find(r=>r.eventId===eventId&&(r.checkinToken||r.id)===token);if(!r)throw Error('Código não localizado neste evento.');if(r.checkinAt)throw Error('Check-in já realizado.');r.checkinAt=new Date().toISOString();set('registrations',a);return r;},session:()=>get('session',null),logout:()=>localStorage.removeItem(prefix+'session'),async login(email,password){if(email.toLowerCase()!=='admin@teste.com'||password!=='123456')throw Error('E-mail ou senha administrativa inválidos.');set('session',{email:email.toLowerCase(),admin:true})}};
})();
