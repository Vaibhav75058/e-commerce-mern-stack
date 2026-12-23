const mongoose=require('mongoose')
const {Schema}=mongoose
const orderSchema=new Schema({
 user:{type:Schema.Types.ObjectId,ref:'User',required:true},
 orderItems:[{name:String,qty:Number,image:String,price:Number,unitPaise:Number,variant:String,product:{type:Schema.Types.ObjectId,ref:'Product'}}],
 shippingAddress:{fullName:String,address:String,state:String,city:String,pincode:String,phone:String},
 totalPrice:{type:Number,required:true},totals:{subtotal:Number,discount:Number,shipping:Number,tax:Number,total:Number,code:String},
 seller:{name:String,address:String,gstin:String},buyer:String,invoiceTest:Boolean,
 isPaid:{type:Boolean,default:false},isDelivered:{type:Boolean,default:false},paidAt:Date,deliveredAt:Date,
 status:{type:String,default:'Processing'},timeline:[{status:String,at:Date}],
 method:String,paymentStatus:String,fingerprint:String,requestId:String,providerOrder:String,paymentId:String,
 reserved:Boolean,expiresAt:Date,tracking:{carrier:String,number:String,url:String}
},{timestamps:true})
orderSchema.index({user:1,requestId:1},{unique:true,partialFilterExpression:{requestId:{$type:'string'}}})
orderSchema.index({providerOrder:1},{unique:true,sparse:true})
orderSchema.index({paymentId:1},{unique:true,sparse:true})
orderSchema.index({paymentStatus:1,expiresAt:1})
module.exports=mongoose.model('Order',orderSchema)
