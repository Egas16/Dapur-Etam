<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="header-toolbar">
        <div class="header-content ion-padding-horizontal">
          <div class="user-info">
            <h1 class="title">Kasir Dashboard</h1>
            <p class="subtitle">Halo, {{ staffName }}</p>
          </div>
          
          <ion-button fill="clear" class="logout-pill" @click="handleLogout">
            <ion-icon slot="start" :icon="logOutOutline"></ion-icon>
            <ion-label>Logout</ion-label>
          </ion-button>
        </div>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding main-content">
      
      <div class="stats-grid">
        <div class="stat-card sand">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="timeOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Menunggu Konfirmasi</span>
              <h2 class="value">{{ pendingOrders.length }}</h2>
              <span class="footer-text">Pesanan baru masuk</span>
            </div>
          </div>
        </div>

        <div class="stat-card clay">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="checkmarkCircleOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Sudah Dikonfirmasi</span>
              <h2 class="value">{{ confirmedCount }}</h2>
              <span class="footer-text">Total sesi ini</span>
            </div>
          </div>
        </div>
      </div>

      <h2 class="section-title">Pesanan Masuk</h2>

      <div v-if="pendingOrders.length > 0" class="order-list-container">
        <div v-for="order in pendingOrders" :key="order.id" class="content-card order-card">
          <div class="card-content">
            <div class="left-info">
              <h3 class="order-id">#ORD-{{ order.id }}</h3>
              <p class="meja-text">Meja {{ order.nomor_meja || '-' }}</p>
              <p class="time-text">{{ formatDate(order.tanggal_transaksi) }}</p>
              
              <div class="items-preview">
                <p class="label-item">Item Pesanan:</p>
                <p class="item-names">{{ order.item_list || 'Sedang memuat item...' }}</p>
              </div>
            </div>
            <div class="right-info">
              <span class="badge-waiting">Pending</span>
              <h3 class="total-price">Rp {{ Number(order.total_bayar).toLocaleString('id-ID') }}</h3>
            </div>
          </div>
          
          <div class="card-footer">
            <button class="btn-detail" @click="viewDetail(order.id)">Lihat Detail</button>
            <button class="btn-confirm" @click="updateStatus(order.id)">
              <ion-icon :icon="checkmarkCircleOutline"></ion-icon> Konfirmasi
            </button>
          </div>
        </div>
      </div>

      <div v-else class="empty-state">
        <div class="empty-content">
          <ion-icon :icon="documentTextOutline"></ion-icon>
          <p>Tidak ada pesanan baru</p>
          <small>Data otomatis diperbarui setiap 5 detik</small>
        </div>
      </div>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon, IonButton, IonLabel,
  loadingController, alertController 
} from '@ionic/vue';
import { 
  logOutOutline, checkmarkCircleOutline, documentTextOutline, timeOutline 
} from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const userData = JSON.parse(localStorage.getItem('user_auth') || '{}');
const staffName = ref(userData.username || 'Kasir');

const pendingOrders = ref<any[]>([]);
const confirmedCount = ref(0);

const fetchOrders = async () => {
  try {
    const res = await axios.get('http://localhost/api/transaksi.php');
    pendingOrders.value = res.data;
  } catch (e) {
    console.error("Gagal load data");
  }
};

const updateStatus = async (id: number) => {
  try {
    await axios.put('http://localhost/api/transaksi.php', { id: id });
    fetchOrders();
    confirmedCount.value++;
  } catch (e) {
    alert("Gagal update");
  }
};

const viewDetail = (id: number) => {
  console.log("Melihat detail pesanan:", id);
};

const formatDate = (dateStr: string) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });
};

const handleLogout = async () => {
  const alert = await alertController.create({
    header: 'Konfirmasi',
    message: 'Apakah Anda yakin ingin keluar?',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      {
        text: 'Ya, Keluar',
        handler: async () => {
          const loading = await loadingController.create({
            message: 'Mengakhiri sesi...',
            spinner: 'crescent'
          });
          await loading.present();
          localStorage.removeItem('user_auth');
          router.replace('/auth-pegawai-hidden');
          loading.dismiss();
        }
      }
    ]
  });
  await alert.present();
};

onMounted(() => {
  if (!localStorage.getItem('user_auth')) {
    router.replace('/auth-pegawai-hidden');
  } else {
    fetchOrders();
    setInterval(fetchOrders, 5000);
  }
});
</script>

<style scoped>
/* Base Theme Sesuai Admin */
.main-content { --background: #fdfdfb; }

/* Header Sesuai Admin (Warna Sage/Putih) */
.header-toolbar { 
  --background: #ffffff; 
  border-bottom: 1px solid #f0f0f0;
  --padding-top: 10px; 
  --padding-bottom: 10px; 
}
.header-content { display: flex; justify-content: space-between; align-items: center; width: 100%; }
.title { font-size: 1.4rem; font-weight: 800; color: #4a6741; margin: 0; }
.subtitle { color: #8e8e8e; margin: 0; font-size: 0.85rem; }
.logout-pill { 
  --background: #f5f5f5; 
  --color: #4a6741; 
  --border-radius: 12px; 
  font-weight: 600; 
  font-size: 0.8rem;
  margin: 0;
}

/* Stats Grid Sesuai Admin */
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { border-radius: 20px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.02); transition: transform 0.3s; }

.stat-card.sand { background: #fdf2e9; color: #af7e4e; }
.stat-card.clay { background: #f1f6fa; color: #5a7d9a; }

.card-body { display: flex; align-items: center; gap: 15px; }
.icon-box { font-size: 3rem; opacity: 0.2; }
.text-box .label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
.text-box .value { font-size: 1.6rem; font-weight: 800; margin: 4px 0; }
.footer-text { font-size: 0.75rem; opacity: 0.8; }

/* Section Title Sesuai Admin */
.section-title { 
  font-size: 1.1rem; font-weight: 700; color: #333; 
  margin-bottom: 20px; border-left: 4px solid #4a6741; padding-left: 12px; 
}

/* Content Card Sesuai Admin */
.content-card { background: white; border-radius: 20px; padding: 20px; border: 1px solid #f0f0f0; margin-bottom: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }

/* Order Card Details */
.card-content { display: flex; justify-content: space-between; }
.order-id { font-weight: 800; margin: 0; font-size: 1.1rem; color: #334155; }
.meja-text { color: #4a6741; margin: 4px 0; font-weight: 800; }
.time-text { font-size: 0.8rem; color: #94a3b8; }

.items-preview { margin-top: 12px; border-top: 1px dashed #f1f5f9; padding-top: 10px; }
.label-item { font-size: 0.7rem; font-weight: bold; color: #94a3b8; text-transform: uppercase; }
.item-names { color: #475569; font-size: 0.9rem; margin-top: 4px; font-weight: 500; }

.badge-waiting { background: #fff4e5; color: #af7e4e; padding: 4px 10px; border-radius: 8px; font-size: 0.7rem; font-weight: 800; text-transform: uppercase; }
.total-price { color: #334155; font-weight: 900; margin-top: 12px; font-size: 1.2rem; }

/* Buttons Modern */
.card-footer { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 20px; }
.btn-detail { background: #f8fafc; color: #64748b; padding: 14px; border-radius: 15px; border: 1px solid #e2e8f0; font-weight: 700; font-size: 0.85rem; cursor: pointer; }
.btn-confirm { background: #4a6741; color: white; padding: 14px; border-radius: 15px; border: none; font-weight: 800; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; transition: all 0.2s; }
.btn-confirm:active { transform: scale(0.98); }

/* Empty State */
.empty-state { display: flex; align-items: center; justify-content: center; min-height: 40vh; text-align: center; }
.empty-content { color: #cbd5e1; }
.empty-content ion-icon { font-size: 60px; margin-bottom: 10px; opacity: 0.3; }

@media (max-width: 600px) {
  .stats-grid { grid-template-columns: 1fr; }
}
</style>