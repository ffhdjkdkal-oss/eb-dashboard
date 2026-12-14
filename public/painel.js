const $=id=>document.getElementById(id);
function mostra(el,texto,tipo){el.textContent=texto;el.className='msg '+tipo}
function esconde(el){el.className='msg oculto'}

async function chama(url,metodo,corpo){
  const r=await fetch(url,{method:metodo,credentials:'same-origin',
    headers:{'Content-Type':'application/json'},body:corpo?JSON.stringify(corpo):undefined});
  const j=await r.json().catch(()=>({}));
  return{status:r.status,dados:j};
}
function mostraLogin(){$('editor').classList.add('oculto');$('login').classList.remove('oculto');$('senha').value=''}
function mostraEditor(){$('login').classList.add('oculto');$('editor').classList.remove('oculto')}

function preenche(c){
  const com=(c.comunidades||[])[0]||{};
  $('nome').value=com.nome||'';
  $('nomeCompleto').value=com.nomeCompleto||'';
  $('grupoRobloxId').value=com.grupoRobloxId||'';
  $('patentes').value=(com.patentes||[]).join('\n');
  $('tempoCdp').value=Object.entries(c.tempoCdp||{}).map(([k,v])=>`${k} = ${v}`).join('\n');
  $('admins').value=(c.admins||[]).join('\n');
  $('canalLogs').value=(c.cfg&&c.cfg.canalLogs)||'';
  $('minRank').value=(c.cfg&&c.cfg.minRank)||'';
}
function lerForm(){
  return{nome:$('nome').value,nomeCompleto:$('nomeCompleto').value,grupoRobloxId:$('grupoRobloxId').value,
    patentes:$('patentes').value,tempoCdp:$('tempoCdp').value,admins:$('admins').value,
    canalLogs:$('canalLogs').value,minRank:$('minRank').value};
}
async function carregaEditor(){
  const r=await chama('/api/config','GET');
  if(r.status===401){mostraLogin();return}
  if(r.status!==200){mostraEditor();mostra($('msg'),r.dados.erro||'Não foi possível carregar a configuração.','erro');return}
  preenche(r.dados);mostraEditor();
}

$('btnLogin').onclick=async()=>{
  const r=await chama('/api/login','POST',{senha:$('senha').value});
  if(r.status===200){esconde($('msgLogin'));carregaEditor()}
  else mostra($('msgLogin'),r.dados.erro||'Erro ao entrar.','erro');
};
$('senha').addEventListener('keydown',e=>{if(e.key==='Enter')$('btnLogin').click()});

$('btnSalvar').onclick=async()=>{
  const r=await chama('/api/config','PUT',lerForm());
  if(r.status===200)mostra($('msg'),'Configuração salva. O bot e o site já usam os novos valores.','ok');
  else if(r.status===401)mostraLogin();
  else if(r.dados.erros)mostra($('msg'),'Corrija antes de salvar:\n- '+r.dados.erros.join('\n- '),'erro');
  else mostra($('msg'),r.dados.erro||'Erro ao salvar.','erro');
};
$('btnSair').onclick=async()=>{await chama('/api/logout','POST');mostraLogin()};

carregaEditor();
