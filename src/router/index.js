import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/teams/:id',
      name: 'team',
      component: () => import('@/views/TeamView.vue'),
      props: true
    },
    {
      path: '/',
      name: 'main',
      component: () => import('@/views/MainView.vue')
    },
  ],
})

export default router
