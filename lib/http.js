function corpo(req){
  try{return typeof req.body==='string'?JSON.parse(req.body||'{}'):(req.body||{})}catch(e){return{}}
}
module.exports={corpo};
