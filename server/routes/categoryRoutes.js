const router=require('express').Router()
const {protect,isAdmin}=require('../middleware/authMiddleware')
const c=require('../controllers/categoryController')
router.get('/',c.getCategories)
router.use(protect,isAdmin)
router.post('/',c.save)
router.put('/:id',c.save)
router.delete('/:id',c.remove)
module.exports=router
