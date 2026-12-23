const mongoose=require('mongoose')
const bcrypt=require('bcryptjs')
const address={fullName:String,phone:String,alternatePhone:String,flat:String,area:String,city:String,state:String,pincode:String,type:String,latitude:Number,longitude:Number}
const schema=new mongoose.Schema({
 name:{type:String,required:true}, email:{type:String,required:true,unique:true},
 password:{type:String,required:true,select:false},isAdmin:{type:Boolean,default:false},
 disabled:Boolean,verified:Boolean,googleId:{type:String,select:false},
 version:{type:Number,default:0},addresses:[new mongoose.Schema(address)],wishlist:[{type:mongoose.Schema.Types.ObjectId,ref:'Product'}],
 pushToken:{type:String,select:false},verifyHash:{type:String,select:false},verifyUntil:Date,verifySent:Date,
 resetHash:{type:String,select:false},resetUntil:Date,resetSent:Date,
 resetPasswordOTP:{type:String,select:false},resetPasswordOTPExpires:{type:Date,select:false}
},{timestamps:true})
schema.pre('save',async function(){if(this.isModified('password'))this.password=await bcrypt.hash(this.password,12)})
schema.methods.matchPassword=function(input){return bcrypt.compare(input,this.password)}
module.exports=mongoose.model('User',schema)
