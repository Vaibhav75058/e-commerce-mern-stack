const User=require('../models/User')
const {line,found,fail}=require('../lib')
const fields='name email isAdmin disabled verified createdAt'
exports.getAllUsers=async(req,res)=>res.json(await User.find().select(fields))
exports.getUserById=async(req,res)=>res.json(found(await User.findById(req.params.id).select(fields)))
exports.deleteUser=async(req,res)=>{
 const user=found(await User.findById(req.params.id))
 if(user.isAdmin)fail(403,'Admin accounts are protected')
 await User.updateOne({_id:user._id,isAdmin:{$ne:true}},{$set:{disabled:req.method==='DELETE'},$inc:{version:1}})
 res.json({ok:true})
}
exports.savePushToken=async(req,res)=>{
 req.user.pushToken=line(200).regex(/^(Expo(nent)?PushToken)\[[\w-]+\]$/).parse(req.body.token)
 await req.user.save()
 res.json({ok:true})
}
exports.broadcastPushNotification=async(req,res)=>{
 const tokens=await User.distinct('pushToken',{pushToken:/^Expo(nent)?PushToken\[/,disabled:{$ne:true}})
 const title=line(80).parse(req.body.title),body=line(300).parse(req.body.body),screen=line(50).parse(req.body.screen||'Home')
 let accepted=0
 for(let i=0;i<tokens.length;i+=100){
 const messages=tokens.slice(i,i+100).map(to=>({to,title,body,data:{screen}}))
 const r=await require('axios').post('https://exp.host/--/api/v2/push/send',messages,{timeout:8000})
 accepted+=r.data.data.filter(t=>t.status==='ok').length
 }
 res.json({accepted,requested:tokens.length})
}
