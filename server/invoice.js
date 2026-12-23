const PDF=require('pdfkit')
const font=require.resolve('@expo-google-fonts/noto-sans/400Regular/NotoSans_400Regular.ttf')
const money=n=>'₹'+(n/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const date=d=>d?new Date(d).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium'}):'Unrecorded'
module.exports=function invoice(o,res){
 const number='INV-'+String(o._id).toUpperCase()
 const test=o.invoiceTest!==false
 const doc=new PDF({size:'A4',margin:44,info:{Title:number,CreationDate:o.deliveredAt||o.createdAt}})
 res.set({'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="'+number+'.pdf"','Cache-Control':'private, no-store'})
 doc.pipe(res)
 doc.font(font)
 let y=0,page=0
 function text(value,x,top,w,size=10,right=false){
 doc.fontSize(size).fillColor('#20201f').text(String(value),x,top,{width:w,align:right?'right':'left'})
 }
 function header(){
 text(test?'TEST INVOICE':'INVOICE',44,36,270,20)
 text(number+'   /   '+(++page),276,44,275,10,true)
 y=85
 }
 function row(values,heading=false){
 const xs=[50,292,344,441],widths=[236,46,91,104]
 const h=Math.max(30,...values.map((v,i)=>doc.fontSize(10).heightOfString(String(v),{width:widths[i]})+16))
 if(y+h>775){doc.addPage();header();labels()}
 if(heading)doc.rect(44,y,507,h).fill('#ecebe8')
 values.forEach((v,i)=>text(v,xs[i],y+7,widths[i],10,i>0))
 y+=h
 doc.moveTo(44,y).lineTo(551,y).strokeColor('#dededb').stroke()
 }
 function labels(){row(['Item','Qty','Unit (INR)','Total (INR)'],true)}
 function paragraph(value){
 const h=doc.fontSize(10).heightOfString(value,{width:507})+10
 if(y+h>775){doc.addPage();header()}
 text(value,44,y,507)
 y+=h
 }
 header()
 paragraph('Ordered '+date(o.createdAt)+'     /     Delivered '+date(o.deliveredAt)+'     /     Invoice date '+date(o.deliveredAt))
 paragraph('Seller   '+[o.seller?.name||'Seller details unavailable',o.seller?.address,o.seller?.gstin&&'GSTIN '+o.seller.gstin].filter(Boolean).join(' · '))
 const a=o.shippingAddress
 paragraph('Buyer   '+[a.fullName||o.buyer,a.address,a.city,a.state,a.pincode,a.phone].filter(Boolean).join(', '))
 paragraph([o.method||'Legacy order',o.paymentStatus||(o.isPaid?'Paid':'Payment unconfirmed'),o.paymentId,o.providerOrder].filter(Boolean).join('   /   '))
 labels()
 for(const i of o.orderItems){
 const unit=i.unitPaise??Math.round(i.price*100)
 row([[i.name,i.variant].filter(Boolean).join(' · '),i.qty,money(unit),money(unit*i.qty)])
 }
 const t=o.totals
 if(y>580){doc.addPage();header()}
 y+=12
 if(t?.total!=null){
 for(const [label,n] of [['Subtotal',t.subtotal],['Discount '+(t.code||''),-t.discount],['Shipping',t.shipping],['Additional tax',t.tax]])row([label,'','',money(n||0)])
 }else paragraph('Legacy order. Discount, shipping and tax breakdown unavailable.')
 row(['Total (INR)','','',money(t?.total??Math.round(o.totalPrice*100))],true)
 y+=12
 if(test)paragraph('For testing only. Not a tax invoice.')
 doc.end()
}

