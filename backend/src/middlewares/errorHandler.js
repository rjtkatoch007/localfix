const errorHandler=(err,req,res,next)=>{
 console.error(err);
 let status=err.status|| (err.name==='SequelizeUniqueConstraintError'?409:500);
 if(err.name==='MulterError') status=err.code==='LIMIT_FILE_SIZE'?413:400;
 if(err.message==='Only JPEG, PNG, and WebP images are allowed') status=400;
 res.status(status).json({message:status===500?'Internal server error':err.message,...(err.details?{details:err.details}:{})});
};
module.exports={errorHandler};
