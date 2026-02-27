<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="header-toolbar">
        <div class="header-content ion-padding-horizontal">
          <div class="user-info">
            <h1 class="title">Dapur Etam</h1>
            <p class="subtitle">Halo, {{ adminName }}</p>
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
        <div class="stat-card sage">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="barChartOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Total Pendapatan</span>
              <h2 class="value">Rp {{ stats.total_pendapatan.toLocaleString('id-ID') }}</h2>
              <span class="footer-text">{{ stats.pesanan_selesai }} pesanan selesai</span>
            </div>
          </div>
        </div>

        <div class="stat-card sand">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="statsChartOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Pendapatan Hari Ini</span>
              <h2 class="value">Rp {{ stats.pendapatan_hari_ini.toLocaleString('id-ID') }}</h2>
              <span class="footer-text">{{ stats.tanggal_hari_ini }}</span>
            </div>
          </div>
        </div>

        <div class="stat-card clay">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="menuOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Rata-rata per Pesanan</span>
              <h2 class="value">Rp {{ rataRata.toLocaleString('id-ID') }}</h2>
              <span class="footer-text">dari {{ stats.pesanan_selesai }} pesanan</span>
            </div>
          </div>
        </div>
      </div>

      <div class="content-card chart-section">
        <h3 class="section-title">Pendapatan 7 Hari Terakhir</h3>
        <div class="chart-wrapper">
          <div class="y-axis">
            <span>Max</span><span></span><span></span><span></span><span>0</span>
          </div>
          <div class="bars-container">
            <div v-for="(item, index) in stats.data_grafik" :key="index" 
                 class="day-col" 
                 :class="{ active: index === 6 }"
                 @click="selectedDay = index">
              
              <div class="bar-fill" 
                   :style="{ height: Math.min((item.total / 100000 * 100), 100) + '%' }">
                <div class="value-tooltip" v-if="selectedDay === index">
                  Rp {{ item.total.toLocaleString('id-ID') }}
                </div>
              </div>
              <span>{{ item.hari }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="content-card manage-section">
        <h3 class="section-title">Kelola Data Etam</h3>
        <div class="manage-grid">
          <div class="manage-box box-sage" @click="router.push('/admin/menu')">
            <ion-icon :icon="menuOutline"></ion-icon>
            <span>Kelola Menu</span>
          </div>
          <div class="manage-box box-sand" @click="router.push('/admin/meja')">
            <ion-icon :icon="gridOutline"></ion-icon>
            <span>Kelola Meja</span>
          </div>
          <div class="manage-box box-clay" @click="router.push('/admin/kategori')">
            <ion-icon :icon="pricetagOutline"></ion-icon>
            <span>Kelola Kategori</span>
          </div>
          <div class="manage-box box-slate" @click="router.push('/admin/pegawai')">
            <ion-icon :icon="peopleOutline"></ion-icon>
            <span>Kelola Pegawai</span>
          </div>
          <div class="manage-box box-olive" @click="router.push('/admin/stok')">
            <ion-icon :icon="archiveOutline"></ion-icon>
            <span>Update Stok</span>
          </div>
          <div class="manage-box box-mocha" @click="router.push('/admin/riwayat')">
            <ion-icon :icon="timeOutline"></ion-icon>
            <span>Riwayat Pesanan</span>
          </div>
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
  logOutOutline, barChartOutline, statsChartOutline, menuOutline, 
  gridOutline, pricetagOutline, peopleOutline, archiveOutline, timeOutline 
} from 'ionicons/icons';
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const selectedDay = ref(-1);
const router = useRouter();
const userData = JSON.parse(localStorage.getItem('user_auth') || '{}');
const adminName = ref(userData.username || 'Admin Utama');

const stats = ref({
  total_pendapatan: 0,
  pesanan_selesai: 0,
  pendapatan_hari_ini: 0,
  tanggal_hari_ini: '',
  data_grafik: [] as any[]
});

const rataRata = computed(() => {
  return stats.value.pesanan_selesai > 0 ? Math.round(stats.value.total_pendapatan / stats.value.pesanan_selesai) : 0;
});

const fetchStats = async () => {
  try {
    const res = await axios.get('http://localhost/api/admin_stats.php');
    if (res.data.status === 'success') {
      stats.value = res.data;
    }
  } catch (err) {
    console.error("Gagal ambil data statistik");
  }
};

const handleLogout = async () => {
  const alert = await alertController.create({
    header: 'Konfirmasi',
    message: 'Apakah Anda yakin ingin keluar dari Dapur Etam?',
    buttons: [
      { text: 'Batal', role: 'cancel', cssClass: 'secondary' },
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
    fetchStats();
  }
});
</script>

<style scoped>
.main-content { --background: #fdfdfb; }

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
}

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { border-radius: 20px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.02); transition: transform 0.3s; }
.stat-card.sage { background: #e8f0e6; color: #4a6741; }
.stat-card.sand { background: #fdf2e9; color: #af7e4e; }
.stat-card.clay { background: #f1f6fa; color: #5a7d9a; }

.card-body { display: flex; align-items: center; gap: 15px; }
.icon-box { font-size: 3rem; opacity: 0.2; }
.text-box .value { font-size: 1.6rem; font-weight: 800; margin: 4px 0; }

.content-card { background: white; border-radius: 20px; padding: 20px; border: 1px solid #f0f0f0; margin-bottom: 24px; }
.section-title { font-size: 1.1rem; font-weight: 700; color: #333; margin-bottom: 20px; border-left: 4px solid #4a6741; padding-left: 12px; }

/* GRAFIK STYLES */
.chart-wrapper { display: flex; height: 200px; padding-top: 10px; }
.y-axis { display: flex; flex-direction: column; justify-content: space-between; padding-right: 15px; color: #94a3b8; font-size: 0.75rem; border-right: 1px solid #f1f5f9; }
.bars-container { flex: 1; display: flex; align-items: flex-end; justify-content: space-around; padding-left: 10px; }

.day-col { 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  width: 10%; 
  height: 100%; 
  justify-content: flex-end; 
  cursor: pointer;
}

.bar-fill { 
  background: #e8f0e6; 
  width: 100%; 
  max-width: 40px;
  border-radius: 6px 6px 0 0; 
  min-height: 5px; 
  position: relative; /* Tooltip akan mengacu pada kontainer ini */
  transition: all 0.3s ease;
}

.day-col.active .bar-fill { background: #4a6741; }

.value-tooltip {
  position: absolute;
  top: -35px; /* Tepat di atas tinggi bar */
  left: 50%;
  transform: translateX(-50%);
  background: #4a6741;
  color: white;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 0.7rem;
  font-weight: bold;
  white-space: nowrap;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
  z-index: 10;
  animation: popIn 0.2s ease-out;
}

.value-tooltip::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 50%;
  transform: translateX(-50%);
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-top: 5px solid #4a6741;
}

@keyframes popIn {
  0% { opacity: 0; transform: translate(-50%, 5px); }
  100% { opacity: 1; transform: translate(-50%, 0); }
}

.day-col span { margin-top: 8px; font-size: 0.7rem; color: #64748b; font-weight: 600; }

/* MANAGE GRID */
.manage-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; }
.manage-box { 
  height: 110px; 
  border-radius: 18px; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  justify-content: center; 
  cursor: pointer; 
  transition: all 0.2s;
}
.box-sage  { background: #eef5ed; color: #5a7d51; }
.box-sand  { background: #fef7ee; color: #b88a5d; }
.box-clay  { background: #f1f6fa; color: #6a8ead; }
.box-slate { background: #f4f4f5; color: #52525b; }
.box-olive { background: #f1f5e9; color: #606c38; }
.box-mocha { background: #f7f2f0; color: #8d6e63; }

@media (max-width: 600px) {
  .manage-grid { grid-template-columns: repeat(2, 1fr); }
  .stats-grid { grid-template-columns: 1fr; }
}
</style>