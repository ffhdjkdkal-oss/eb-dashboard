const {senhaOk,criaSessao,cookieHeader,DURACAO_MS}=require('../lib/auth');
const {corpo}=require('../lib/http');
module.exports=async(req,res)=>{
  if(req.method!=='POST')return res.status(405).json({erro:'Método não permitido.'});
  if(!process.env.PAINEL_SENHA||!process.env.PAINEL_SEGREDO)return res.status(500).json({erro:'Painel não configurado (PAINEL_SENHA e PAINEL_SEGREDO).'});
  if(!senhaOk(corpo(req).senha))return res.status(401).json({erro:'Senha incorreta.'});
  res.setHeader('Set-Cookie',cookieHeader(criaSessao(),Math.floor(DURACAO_MS/1000)));
  res.status(200).json({ok:true});
};
