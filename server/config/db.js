const mongoose=require('mongoose')
module.exports=async function connectDB(){
 const uri=process.env.MONGO_URI
 if(!uri || new URL(uri).pathname!=='/shopease'||process.env.NODE_ENV==='test') throw Error('Expected shopease database')
 await mongoose.connect(uri,{dbName:'shopease',serverSelectionTimeoutMS:12000})
}
