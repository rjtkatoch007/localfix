const jwt = require('jsonwebtoken'); const { User } = require('../models');
async function authenticate(req,res,next) {
 try {
  const header=req.headers.authorization||''; const token=header.startsWith('Bearer ')?header.slice(7):null;
  if(!token) return res.status(401).json({message:'Authentication required'});
  const payload=jwt.verify(token,process.env.JWT_SECRET); const user=await User.findByPk(payload.sub);
  if(!user || !user.isActive) return res.status(401).json({message:'Invalid or inactive account'});
  req.user=user; next();
 } catch(err) { return res.status(401).json({message:'Invalid or expired token'}); }
}
function authorize(...roles) { return (req,res,next)=> roles.includes(req.user?.role) ? next() : res.status(403).json({message:'Insufficient permissions'}); }
module.exports={authenticate,authorize};
