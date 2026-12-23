require('./database').start().then(ctx=>{
 const server=ctx.app.listen(5018,'127.0.0.1',()=>console.log('Isolated preview API ready on 5018'))
 process.on('SIGINT',()=>server.close(async()=>{await ctx.stop();process.exit()}))
})
