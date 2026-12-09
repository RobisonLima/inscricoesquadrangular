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
 // Autenticação exclusivamente administrativa, simulada. Na versão final,
 // validar no servidor e usar sessão segura e password_hash/password_verify.
 return {id,events:()=>get('events'),saveEvent(e){let a=get('events');if(e.featured)a=a.map(x=>({...x,featured:false}));set('events',[...a.filter(x=>x.id!==e.id),e])},deleteEvent(id){set('events',get('events').filter(e=>e.id!==id))},registrations:()=>get('registrations'),register(r){set('registrations',[...get('registrations'),{...r,id:id(),created:new Date().toISOString()}])},session:()=>get('session',null),logout:()=>localStorage.removeItem(prefix+'session'),async login(email,password){if(email.toLowerCase()!=='admin@teste.com'||password!=='123456')throw Error('E-mail ou senha administrativa inválidos.');set('session',{email:email.toLowerCase(),admin:true})}};
})();
