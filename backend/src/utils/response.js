export const ok=(res,data,status=200)=>res.status(status).json(data);
export const fail=(res,error='Error',status=400)=>res.status(status).json({error});
