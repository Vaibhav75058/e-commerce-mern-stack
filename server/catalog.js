const mappings={
 'Sony WH-1000XM5':['sony','1618366712010'],
 'iPhone 15 Pro':['iphone','1695048133142'],
 'Samsung Galaxy S24 Ultra':['galaxy','1706439136193'],
 'OnePlus 12':['oneplus','1598327105666'],
 'MacBook Air M3':['macbook','1517336714731'],
 'Nike Air Max 270':['nike','1542291026'],
 "Levi's 511 Slim Jeans":['jeans','1542272604'],
 'Adidas Ultraboost 22':['adidas','1608231387042'],
 'Instant Pot Duo 7-in-1':['pot','1556909114'],
 'Dyson V15 Detect Vacuum':['dyson','1558618666'],
 'IKEA MALM Bed Frame':['bed','1555041469'],
 'boAt Rockerz 450':['boat','1505740420928']
}
function photo(p){
 const item=Object.hasOwn(mappings,p.name)&&mappings[p.name]
 return item&&(!p.image||p.image.startsWith('file:')||p.image.includes('images.unsplash.com/photo-'+item[1])||p.image.includes('photo-1560343090'))?'/studio/'+item[0]+'.webp':p.image
}
const available={archived:{$ne:true},inStock:{$ne:false},stock:{$gt:0}}
module.exports={photo,available,mappings}
