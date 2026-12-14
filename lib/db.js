/* Acesso à tabela config (Neon). Variável: DATABASE_URL. Mesma tabela que o bot e o site usam. */
const {Pool}=require('pg');
let pool=null;
const getPool=()=>pool||(pool=new Pool({connectionString:process.env.DATABASE_URL,max:1}));
async function getConfig(){
  const r=await getPool().query('SELECT dados FROM config WHERE id=1');
  return r.rows[0]?r.rows[0].dados:{};
}
async function setConfig(dados){
  await getPool().query(
    `INSERT INTO config (id,dados) VALUES (1,$1::jsonb) ON CONFLICT (id) DO UPDATE SET dados=EXCLUDED.dados`,
    [JSON.stringify(dados)]);
}
module.exports={getConfig,setConfig};
