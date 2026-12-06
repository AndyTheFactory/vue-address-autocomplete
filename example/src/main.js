import { createApp } from 'vue'
import AddressPerfect from '@addressperfect/vue-address-autocomplete'
import App from './App.vue'

// Optional: route requests through your own proxy that holds the RapidAPI key,
// e.g. VITE_AP_BASE_URL=http://localhost:8787 npm run dev
const baseUrl = import.meta.env.VITE_AP_BASE_URL || undefined

createApp(App).use(AddressPerfect, { baseUrl }).mount('#app')
