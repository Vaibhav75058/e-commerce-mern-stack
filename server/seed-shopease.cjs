'use strict';
const mongoose = require('mongoose');
const path = require('node:path');
require('dotenv').config({path:path.join(__dirname,'.env')});
const products = [
  {
    name: 'iPhone 15 Pro',
    description: 'Apple iPhone 15 Pro with A17 Pro chip, 48MP camera system, and titanium design. Experience the most powerful iPhone ever made.',
    price: 134900,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500',
    brand: 'Apple',
    stock: 15,
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Samsung Galaxy S24 Ultra with Snapdragon 8 Gen 3, 200MP camera, and built-in S Pen. The ultimate Android experience.',
    price: 129999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1706439136193-7d98cc8e3d12?w=500',
    brand: 'Samsung',
    stock: 20,
  },
  {
    name: 'MacBook Air M3',
    description: 'Apple MacBook Air with M3 chip, 13.6-inch Liquid Retina display, 18-hour battery life. Supercharged by M3.',
    price: 114900,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500',
    brand: 'Apple',
    stock: 10,
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Industry-leading noise canceling headphones with 30-hour battery, crystal clear hands-free calling.',
    price: 29990,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500',
    brand: 'Sony',
    stock: 30,
  },
  {
    name: 'Nike Air Max 270',
    description: 'Nike Air Max 270 running shoes with large Air unit for all-day comfort. Lightweight and stylish design.',
    price: 12995,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500',
    brand: 'Nike',
    stock: 50,
  },
  {
    name: 'Levi\'s 511 Slim Jeans',
    description: 'Classic Levi\'s 511 slim fit jeans in premium stretch denim. Perfect for everyday casual wear.',
    price: 3999,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500',
    brand: 'Levis',
    stock: 75,
  },
  {
    name: 'Adidas Ultraboost 22',
    description: 'Adidas Ultraboost 22 with responsive BOOST midsole and Primeknit upper for ultimate running comfort.',
    price: 14999,
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500',
    brand: 'Adidas',
    stock: 40,
  },
  {
    name: 'Instant Pot Duo 7-in-1',
    description: 'Instant Pot Duo 7-in-1 electric pressure cooker. Pressure cook, slow cook, rice cooker, steamer, saute, yogurt maker.',
    price: 8999,
    category: 'Home & Kitchen',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500',
    brand: 'Instant Pot',
    stock: 25,
  },
  {
    name: 'Dyson V15 Detect Vacuum',
    description: 'Dyson V15 Detect cordless vacuum with laser dust detection and powerful suction. Deep cleans your home effortlessly.',
    price: 52900,
    category: 'Home & Kitchen',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500',
    brand: 'Dyson',
    stock: 12,
  },
  {
    name: 'IKEA MALM Bed Frame',
    description: 'IKEA MALM bed frame in white with clean lines and modern design. Includes 4 storage boxes underneath.',
    price: 24999,
    category: 'Home & Kitchen',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=500',
    brand: 'IKEA',
    stock: 8,
  },
  {
    name: 'OnePlus 12',
    description: 'OnePlus 12 with Snapdragon 8 Gen 3, Hasselblad camera, 100W SUPERVOOC charging. Never Settle.',
    price: 64999,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500',
    brand: 'OnePlus',
    stock: 22,
  },
  {
    name: 'boAt Rockerz 450',
    description: 'boAt Rockerz 450 wireless headphones with 15 hours battery, 40mm drivers, and foldable design.',
    price: 1499,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500',
    brand: 'boAt',
    stock: 100,
  },
];
async function main(){
  const uri = process.env.MONGO_URI;
  if (!uri || new URL(uri).pathname !== '/shopease') return console.error('Stopped. Check server/.env MONGO_URI database path. Expected /shopease before any query string.');
  await mongoose.connect(uri,{serverSelectionTimeoutMS:12000});
  if(mongoose.connection.name !== 'shopease') throw Error('Wrong database');
  const User = require('./models/User');
  const Category = require('./models/category');
  const Product = require('./models/product');
  let owner, added=0;
  for(const p of products){
    if(await Product.findOne({name:p.name,brand:p.brand})) continue;
    if(!owner){
      const email='catalog@shopease.invalid';
      owner=await User.findOne({email}) || await User.create({name:'ShopEase Catalog',email,password:require('node:crypto').randomBytes(32).toString('hex'),isAdmin:false});
    }
    const category=await Category.findOne({name:p.category}) || await Category.create({name:p.category,image:p.image});
    await Product.create({...p,user:owner._id,category:category._id});
    added++;
  }
  console.log('Products added:',added,'Already present:',products.length-added);
  try{
    const r=await fetch('http://localhost:5000/api/products',{signal:AbortSignal.timeout(8000)});
    const list=await r.json();
    if(!r.ok || !Array.isArray(list)) throw Error();
    console.log('Local API products:',list.length);
    console.log('Demo products with categories:',products.filter(p=>list.some(x=>x.name===p.name && x.category?.name===p.category)).length,'of',products.length);
  }catch{ console.log('Check backend on port 5000. API verification failed.'); }
}
main().catch(e=>{console.error('Stopped:',e.name,e.code||'',Object.keys(e.errors||{}));process.exitCode=1}).finally(()=>mongoose.disconnect());

