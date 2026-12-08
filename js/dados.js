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
 // Hash local apenas para evitar texto puro na demonstração. Não é autenticação segura.
 async function hash(s){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('')}
 return {id,events:()=>get('events'),saveEvent(e){let a=get('events');if(e.featured)a=a.map(x=>({...x,featured:false}));set('events',[...a.filter(x=>x.id!==e.id),e])},deleteEvent(id){set('events',get('events').filter(e=>e.id!==id))},registrations:()=>get('registrations'),register(r){set('registrations',[...get('registrations'),{...r,id:id(),created:new Date().toISOString()}])},session:()=>get('session',null),logout:()=>localStorage.removeItem(prefix+'session'),async signup(email,password){email=email.toLowerCase();let a=get('users');if(email==='admin@teste.com'||a.some(u=>u.email===email))throw Error('E-mail já cadastrado.');a.push({email,password:await hash(password)});set('users',a)},async login(email,password){email=email.toLowerCase();let admin=email==='admin@teste.com'&&password==='123456';let u=get('users').find(u=>u.email===email);if(!admin&&(!u||u.password!==await hash(password)))throw Error('E-mail ou senha inválidos.');set('session',{email,admin})}};
})();
