const {z}=require('zod');
const register=z.object({name:z.string().trim().min(2).max(80),email:z.string().trim().email().max(160),password:z.string().min(8).max(72)});
const login=z.object({email:z.string().email(),password:z.string().min(1)});
module.exports={register,login};
