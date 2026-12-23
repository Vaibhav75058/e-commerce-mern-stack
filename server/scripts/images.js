require('dotenv').config({quiet:true})
const mongoose=require('mongoose')
const {photo}=require('../catalog')
async function preview(){
 await require('../config/db')()
 const list=await mongoose.connection.collection('products').find({},{projection:{name:1,image:1}}).toArray()
 console.table(list.map(p=>({name:p.name,preview:photo(p)===p.image?'keep / review manually':photo(p)})))
}
preview().catch(()=>{console.error('Unable to preview');process.exitCode=1}).finally(()=>mongoose.disconnect())
