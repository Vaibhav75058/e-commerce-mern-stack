const {address,found,fail}=require('../lib')
exports.getAddresses=(req,res)=>res.json(req.user.addresses)
exports.addAddress=async(req,res)=>{
 if(req.user.addresses.length>=20)fail(400,'Maximum 20 addresses')
 req.user.addresses.push(address.parse(req.body))
 await req.user.save()
 res.json(req.user.addresses)
}
exports.updateAddress=async(req,res)=>{
 found(req.user.addresses.id(req.params.id)).set(address.parse(req.body))
 await req.user.save()
 res.json(req.user.addresses)
}
exports.deleteAddress=async(req,res)=>{
 found(req.user.addresses.id(req.params.id)).deleteOne()
 await req.user.save()
 res.json(req.user.addresses)
}
