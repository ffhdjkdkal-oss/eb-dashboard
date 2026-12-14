/* GET: lê a configuração completa. PUT: valida e salva. Exige sessão do painel. */
const db=require('../lib/db');
const {sessaoOk}=require('../lib/auth');
const {montaConfig}=require('../lib/validar');
const {corpo}=require('../lib/http');
module.exports=async(req,res)=>{
  if(!sessaoOk(req))return res.status(401).json({erro:'Sessão expirada. Entre de novo.'});
  try{
    if(req.method==='GET')return res.status(200).json(await db.getConfig());
    if(req.method==='PUT'){
      const atual=await db.getConfig();
      const r=montaConfig(corpo(req),atual);
      if(r.erros)return res.status(400).json({erros:r.erros});
      await db.setConfig(r.config);
      return res.status(200).json({ok:true});
    }
    return res.status(405).json({erro:'Método não permitido.'});
  }catch(e){
    console.error('painel config:',e);
    res.status(500).json({erro:'Erro ao acessar o banco de dados.'});
  }
};
