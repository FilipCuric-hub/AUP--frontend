import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const Pocetna = () => import('@/views/pages/Pocetna.vue')
const Borci = () => import('@/views/borci/Borci.vue')
const BoracForma = () => import('@/views/borci/BoracForma.vue')
const Eventi = () => import('@/views/eventi/Eventi.vue')
const EventForma = () => import('@/views/eventi/EventForma.vue')
const Karte = () => import('@/views/karte/Karte.vue')

const routes: RouteRecordRaw[] = [
  { path: '/', name: 'Pocetna', component: Pocetna },

  { path: '/borci', name: 'Borci', component: Borci },
  { path: '/borci/dodaj', name: 'BoracDodaj', component: BoracForma },
  { path: '/borci/:id/uredi', name: 'BoracUredi', component: BoracForma },

  { path: '/eventi', name: 'Eventi', component: Eventi },
  { path: '/eventi/dodaj', name: 'EventDodaj', component: EventForma },
  { path: '/eventi/:id/uredi', name: 'EventUredi', component: EventForma },

  { path: '/karte', name: 'Karte', component: Karte },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router

