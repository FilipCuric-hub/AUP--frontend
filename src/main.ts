import { createApp } from 'vue'
import App from './App.vue'
import router from './routes'
import { registerPlugins } from '@/plugins'
import 'unfonts.css'

const app = createApp(App)

registerPlugins(app)
app.use(router)

app.mount('#app')
