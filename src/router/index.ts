import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/select-table' },
  
  // Rute Publik
  { 
    path: '/select-table', 
    name: 'SelectTable',
    component: () => import('../views/SelectTable.vue') 
  },
  { 
    path: '/order-menu', 
    name: 'OrderMenu',
    component: () => import('../views/OrderMenu.vue') 
  },

  /* --- TAMBAHKAN RUTE INI AGAR BARCODE MUNCUL --- */
  { 
    path: '/order-detail/:id', 
    name: 'OrderDetail',
    component: () => import('../views/OrderDetail.vue') 
  },

  // Rute Pegawai
  { 
    path: '/auth-pegawai-hidden', 
    name: 'Login',
    component: () => import('../views/LoginPegawai.vue') 
  },
  { 
    path: '/admin-dashboard', 
    component: () => import('../views/AdminDashboard.vue'), 
    meta: { role: 'Admin' } 
  },
  { 
    path: '/kasir-dashboard', 
    component: () => import('../views/KasirDashboard.vue'), 
    meta: { role: 'Kasir' } 
  },
  { 
    path: '/dapur-dashboard', 
    component: () => import('../views/DapurDashboard.vue'), 
    meta: { role: 'Dapur' } 
  },
  { 
    path: '/admin/menu', 
    component: () => import('../views/KelolaMenu.vue'), 
    meta: { role: 'Admin' } 
  },
    { 
    path: '/admin/meja', 
    component: () => import('../views/KelolaMeja.vue'), 
    meta: { role: 'Admin' } 
  },
  { 
    path: '/admin/kategori', 
    component: () => import('../views/KelolaKategori.vue'), 
    meta: { role: 'Admin' } 
  },
  { 
    path: '/admin/pegawai', 
    component: () => import('../views/KelolaPegawai.vue'), 
    meta: { role: 'Admin' } 
  },
  { 
    path: '/admin/stok', 
    component: () => import('../views/UpdateStok.vue'), 
    meta: { role: 'Admin' } 
  },
  { 
    path: '/admin/riwayat', 
    component: () => import('../views/RiwayatPesanan.vue'), 
    meta: { role: 'Admin' } 
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
});

// Guard sudah benar
router.beforeEach((to, from, next) => {
  const user = JSON.parse(localStorage.getItem('user_auth') || '{}');
  
  if (to.meta.role) {
    if (user && user.role === to.meta.role) {
      next();
    } else {
      next('/auth-pegawai-hidden');
    }
  } else {
    next();
  }
});

export default router;