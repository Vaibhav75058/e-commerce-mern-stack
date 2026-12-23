import process from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
const proxy={'/api':{target:'http://127.0.0.1:'+(process.env.SHOP_TEST==='1'?'5018':'5000')}}
export default defineConfig({plugins:[react()],server:{proxy},preview:{proxy}})

