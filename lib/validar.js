/* Converte o formulário em configuração válida. Campos que o formulário não mostra (divisoes, filiacoes,
   permissoes, logo etc.) são preservados do valor atual. Devolve {erros} ou {config}. */
const ID=/^\d{17,20}$/, NICK=/^[A-Za-z0-9_]{3,20}$/;
const linhas=t=>String(t||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);

function montaConfig(form,atual){
  atual=atual||{};
  const erros=[];
  const nome=String(form.nome||'').trim(), nomeCompleto=String(form.nomeCompleto||'').trim();
  if(!nome||nome.length>60)erros.push('Nome da comunidade é obrigatório (até 60 caracteres).');
  const grupo=String(form.grupoRobloxId||'').trim();
  if(!/^\d{1,15}$/.test(grupo))erros.push('O ID do grupo Roblox deve ter só números.');
  const patentes=linhas(form.patentes);
  if(!patentes.length)erros.push('Informe pelo menos uma patente.');
  if(new Set(patentes).size!==patentes.length)erros.push('Há patentes repetidas na lista.');
  if(patentes.some(p=>p.length>60))erros.push('Algum nome de patente tem mais de 60 caracteres.');

  const tempoCdp={};
  for(const l of linhas(form.tempoCdp)){
    const m=l.match(/^(.+?)\s*=\s*(\d+(?:[.,]\d+)?)$/);
    if(!m){erros.push(`CDP inválido: "${l}". Use o formato "Patente = dias".`);continue}
    const p=m[1].trim(),dias=Number(m[2].replace(',','.'));
    if(!patentes.includes(p)){erros.push(`"${p}" está no CDP, mas não está na lista de patentes.`);continue}
    tempoCdp[p]=dias;
  }

  const admins=linhas(form.admins).map(a=>a.replace(/^<@!?/,'').replace(/>$/,''));
  const invalidos=admins.filter(a=>!ID.test(a)&&!NICK.test(a));
  if(invalidos.length)erros.push(`Admin inválido: ${invalidos.join(', ')}. Use ID do Discord ou nick do Roblox.`);

  const canal=String(form.canalLogs||'').trim();
  if(canal&&!ID.test(canal))erros.push('O canal de logs deve ser um ID do Discord (17 a 20 números).');
  const minRank=String(form.minRank||'').trim();
  if(minRank&&!patentes.includes(minRank))erros.push('A patente mínima para promover deve estar na lista de patentes.');

  if(erros.length)return{erros};

  const comunidades=atual.comunidades||[];
  const base=comunidades[0]||{};
  const comunidade={...base,id:base.id||'eb',nome,nomeCompleto,grupoRobloxId:Number(grupo),patentes};
  const cfgAtual=atual.cfg||{};
  const novo={...atual,
    comunidades:[comunidade,...comunidades.slice(1)],
    admins,tempoCdp,
    cfg:{...cfgAtual,canalLogs:canal||undefined,minRank:minRank||undefined}};
  return{config:JSON.parse(JSON.stringify(novo))};
}
module.exports={montaConfig};
