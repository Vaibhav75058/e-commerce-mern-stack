const mongoose=require('mongoose')
const {MongoMemoryReplSet}=require('mongodb-memory-server-core')
const {randomBytes}=require('crypto')
const Product=require('../models/product')
const Category=require('../models/category')
const User=require('../models/User')
const Order=require('../models/Order')
const fixtures=require('./fixtures.json')
exports.start=async function(){
 for(const k of Object.keys(process.env))if(/^(MONGO_URI|GEMINI_|GOOGLE_CLIENT|RAZORPAY_|SMTP_|MAIL_FROM|SELLER_|TRUST_PROXY|FREE_SHIPPING)/.test(k))delete process.env[k]
 const password=randomBytes(20).toString('hex')
 Object.assign(process.env,{NODE_ENV:'test',JWT_SECRET:randomBytes(48).toString('hex'),CLIENT_ORIGIN:'http://127.0.0.1:5178',SHIPPING_PAISE:'4900',FREE_SHIPPING_PAISE:'250000',TAX_BPS:'0'})
 const db=await MongoMemoryReplSet.create({replSet:{count:1,ip:'127.0.0.1'}})
 const uri=db.getUri('shopease_test')
 if(!/^mongodb:\/\/127\.0\.0\.1:\d+\/shopease_test\?/.test(uri))throw Error('Refusing non-isolated DB')
 await mongoose.connect(uri)
 if(mongoose.connection.name!=='shopease_test'||mongoose.connection.host!=='127.0.0.1')throw Error('Wrong database')
 await Promise.all([Order.init(),User.init(),Product.init(),Category.init()])
 const admin=await User.create({name:'Store Manager',email:'admin@example.invalid',password,isAdmin:true})
 const customer=await User.create({name:'Aarav Mehta',email:'shopper@example.invalid',password,verified:true})
 const categories={}
 for(const name of ['Electronics','Fashion','Home & Living','Beauty','Sports','Toys'])categories[name]=await Category.create({name})
 const data=[...fixtures.map(p=>({...p,category:p.category==='Home & Kitchen'?'Home & Living':p.category})),
 ...[['Skin care set','Beauty','beauty',1450],['Tennis racquet','Sports','sports',2400],['Rolling puppy','Toys','toys',900],['Canvas backpack','Fashion','backpack',2350],['White sneakers','Fashion','sneakers',2490],['Sage cotton shirt','Fashion','shirt',1890]].map(([name,category,key,price])=>({name,category,image:'/studio/'+key+'.webp',brand:'Studio',description:name+' from the Studio collection.',price,stock:8}))]
 const products=[]
 for(const p of data){
 const doc=await Product.create({...p,category:categories[p.category]._id,user:admin._id,...(p.name==='Sage cotton shirt'?{variants:['S','M','L'],originalPrice:2100}:{}),...(p.name.includes('Sony')?{gallery:['/studio/electronics.webp'],stock:4}:{})})
 products.push(doc)
 }
 const app=require('../app')
 const mailbox=[]
 app.locals.mail={sendMail:async m=>mailbox.push(m)}
 return {app,admin,customer,products,categories,password,mailbox,stop:async()=>{await mongoose.disconnect();await db.stop()}}
}
