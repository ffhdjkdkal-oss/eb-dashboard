/* Sessão do painel: cookie HttpOnly assinado com HMAC. Variáveis: PAINEL_SENHA, PAINEL_SEGREDO. */
const crypto=require('crypto');
const COOKIE='painel_sessao';
const DURACAO_MS=8*3600e3;
const segredo=()=>process.env.PAINEL_SEGREDO||'';
const assinatura=p=>crypto.createHmac('sha256',segredo()).update(p).digest('base64url');

function criaSessao(){
  const p=Buffer.from(JSON.stringify({exp:Date.now()+DURACAO_MS})).toString('base64url');
  return p+'.'+assinatura(p);
}
function sessaoValida(token){
  if(!token||!segredo())return false;
  const i=token.lastIndexOf('.');if(i<0)return false;
  const p=token.slice(0,i),s=token.slice(i+1),esp=assinatura(p);
  if(s.length!==esp.length||!crypto.timingSafeEqual(Buffer.from(s),Buffer.from(esp)))return false;
  try{return JSON.parse(Buffer.from(p,'base64url').toString()).exp>Date.now()}catch(e){return false}
}
function cookieDe(req){
  const m=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='));
  return m?m.slice(COOKIE.length+1):null;
}
const sessaoOk=req=>sessaoValida(cookieDe(req));
const cookieHeader=(valor,maxAge)=>`${COOKIE}=${valor}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;
function senhaOk(s){
  const esp=process.env.PAINEL_SENHA||'',a=Buffer.from(String(s||'')),b=Buffer.from(esp);
  return esp.length>0&&a.length===b.length&&crypto.timingSafeEqual(a,b);
}
module.exports={criaSessao,sessaoOk,cookieHeader,senhaOk,DURACAO_MS};
