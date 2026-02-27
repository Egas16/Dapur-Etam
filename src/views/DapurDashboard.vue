<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="header-toolbar">
        <div class="header-content ion-padding-horizontal">
          <div class="user-info">
            <h1 class="title">Dapur Etam</h1>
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
        <div class="stat-card sage">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="timeOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Antrean</span>
              <h2 class="value">{{ listAntreanMeja.length }}</h2>
              <span class="footer-text">Pesanan baru masuk</span>
            </div>
          </div>
        </div>

        <div class="stat-card sand">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="restaurantOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Proses Masak</span>
              <h2 class="value">{{ listProsesMeja.length }}</h2>
              <span class="footer-text">Sedang diolah chef</span>
            </div>
          </div>
        </div>

        <div class="stat-card clay">
          <div class="card-body">
            <div class="icon-box"><ion-icon :icon="checkmarkCircleOutline"></ion-icon></div>
            <div class="text-box">
              <span class="label">Siap Saji</span>
              <h2 class="value">{{ listSelesaiMeja.length }}</h2>
              <span class="footer-text">Menunggu pramusaji</span>
            </div>
          </div>
        </div>
      </div>

      <div class="kitchen-container">
        <div class="kitchen-grid">
          
          <div class="kitchen-col">
            <h3 class="section-title st-sage">Antrean Masuk</h3>
            <div class="col-body">
              <div v-if="listAntreanMeja.length > 0">
                <div v-for="meja in listAntreanMeja" :key="meja.transaksi_id" class="order-card border-sage">
                  <div class="card-top">
                    <span class="order-id">#ORD-{{ meja.transaksi_id }}</span>
                    <span class="badge badge-sage">BARU</span>
                  </div>
                  <h2 class="meja-name">Meja {{ meja.nomor_meja }}</h2>
                  <div class="menu-list">
                    <p v-for="item in meja.items" :key="item.id" class="menu-item">
                      <strong>{{ item.jumlah }}x</strong> {{ item.nama_menu }}
                    </p>
                  </div>
                  <button class="btn-step btn-sage" @click="updateMejaStatus(meja.transaksi_id, 'sedang_dimasak')">
                    Mulai Masak <ion-icon :icon="restaurantOutline"></ion-icon>
                  </button>
                </div>
              </div>
              <div v-else class="empty-state-mini">Belum ada antrean</div>
            </div>
          </div>

          <div class="kitchen-col">
            <h3 class="section-title st-sand">Sedang Dimasak</h3>
            <div class="col-body">
              <div v-if="listProsesMeja.length > 0">
                <div v-for="meja in listProsesMeja" :key="meja.transaksi_id" class="order-card border-sand">
                  <div class="card-top">
                    <span class="order-id">#ORD-{{ meja.transaksi_id }}</span>
                    <span class="badge badge-sand">PROSES</span>
                  </div>
                  <h2 class="meja-name">Meja {{ meja.nomor_meja }}</h2>
                  <div class="menu-list">
                    <p v-for="item in meja.items" :key="item.id" class="menu-item">
                      <strong>{{ item.jumlah }}x</strong> {{ item.nama_menu }}
                    </p>
                  </div>
                  <button class="btn-step btn-clay" @click="updateMejaStatus(meja.transaksi_id, 'selesai')">
                    Selesai Masak <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
                  </button>
                </div>
              </div>
              <div v-else class="empty-state-mini">Dapur sedang luang</div>
            </div>
          </div>

          <div class="kitchen-col">
            <h3 class="section-title st-clay">Siap Disajikan</h3>
            <div class="col-body">
              <div v-if="listSelesaiMeja.length > 0">
                <div v-for="meja in listSelesaiMeja" :key="meja.transaksi_id" class="order-card border-clay">
                  <div class="card-top">
                    <span class="order-id">#ORD-{{ meja.transaksi_id }}</span>
                    <span class="badge badge-clay">SIAP</span>
                  </div>
                  <h2 class="meja-name">Meja {{ meja.nomor_meja }}</h2>
                  <div class="menu-list">
                    <p v-for="item in meja.items" :key="item.id" class="menu-item">
                      <strong>{{ item.jumlah }}x</strong> {{ item.nama_menu }}
                    </p>
                  </div>
                  <button class="btn-step btn-clay-outline" @click="updateMejaStatus(meja.transaksi_id, 'diambil')">
                    Pesanan Diambil <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
                  </button>
                </div>
              </div>
              <div v-else class="empty-state-mini">Belum ada yang siap</div>
            </div>
          </div>

        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { 
  IonPage, IonHeader, IonToolbar, IonContent, IonIcon, IonButton, IonLabel,
  alertController 
} from '@ionic/vue';
import { 
  logOutOutline, timeOutline, restaurantOutline, checkmarkCircleOutline 
} from 'ionicons/icons';
import { useRouter } from 'vue-router';
import axios from 'axios';

interface OrderItem {
  id: number;
  transaksi_id: number;
  nama_menu: string;
  jumlah: number;
  status_item: string;
  nomor_meja: string;
}

interface GroupedMeja {
  transaksi_id: number;
  nomor_meja: string;
  status: string;
  items: OrderItem[];
}

const router = useRouter();
const userData = JSON.parse(localStorage.getItem('user_auth') || '{}');
const staffName = ref(userData.username || 'Chef Dapur');
const rawItems = ref<OrderItem[]>([]);
let interval: any = null;

const fetchItems = async () => {
  try {
    const res = await axios.get('http://localhost/api/dapur_orders.php');
    rawItems.value = res.data;
  } catch (e) {
    console.error("Gagal sinkronisasi data dapur");
  }
};

const groupedMeja = computed<GroupedMeja[]>(() => {
  const groups: Record<number, GroupedMeja> = {};
  rawItems.value.forEach((item) => {
    const id = item.transaksi_id;
    if (!groups[id]) {
      groups[id] = {
        transaksi_id: id,
        nomor_meja: item.nomor_meja,
        status: item.status_item, 
        items: []
      };
    }
    groups[id].items.push(item);
  });
  return Object.values(groups);
});

const listAntreanMeja = computed(() => groupedMeja.value.filter(m => m.status === 'proses'));
const listProsesMeja = computed(() => groupedMeja.value.filter(m => m.status === 'sedang_dimasak'));
const listSelesaiMeja = computed(() => groupedMeja.value.filter(m => m.status === 'selesai'));

const updateMejaStatus = async (transaksiId: number, newStatus: string) => {
  try {
    await axios.put('http://localhost/api/dapur_orders.php', { 
      transaksi_id: transaksiId, 
      status: newStatus 
    });
    await fetchItems();
  } catch (e) {
    console.error("Error update:", e);
  }
};

const handleLogout = async () => {
  const alert = await alertController.create({
    header: 'Konfirmasi',
    message: 'Keluar dari Dapur?',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      {
        text: 'Ya, Keluar',
        handler: () => {
          localStorage.removeItem('user_auth');
          router.replace('/auth-pegawai-hidden');
        }
      }
    ]
  });
  await alert.present();
};

onMounted(() => {
  fetchItems();
  interval = setInterval(fetchItems, 5000);
});

onUnmounted(() => {
  if(interval) clearInterval(interval);
});
</script>

<style scoped>
/* Base Theme Dapur Etam */
.main-content { --background: #fdfdfb; }

/* Header - DISAMAKAN DENGAN ADMIN */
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

/* Stats Card - DISAMAKAN DENGAN ADMIN */
.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; margin-bottom: 24px; }
.stat-card { border-radius: 20px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.02); transition: transform 0.3s; }

.stat-card.sage { background: #e8f0e6; color: #4a6741; }
.stat-card.sand { background: #fdf2e9; color: #af7e4e; }
.stat-card.clay { background: #f1f6fa; color: #5a7d9a; }

.card-body { display: flex; align-items: center; gap: 15px; }
.icon-box { font-size: 3rem; opacity: 0.2; }
.text-box .label { font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
.text-box .value { font-size: 1.6rem; font-weight: 800; margin: 4px 0; }
.footer-text { font-size: 0.8rem; opacity: 0.8; }

/* Kanban Board Layout */
.kitchen-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; align-items: start; }
.kitchen-col { background: #f8f9f8; border-radius: 24px; padding: 15px; min-height: 600px; border: 1px solid #f0f0f0; }

.section-title { 
  font-size: 1rem; font-weight: 800; margin: 0 0 15px 0; padding: 12px; 
  background: white; border-radius: 15px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.02);
}
.st-sage { color: #4a6741; border-bottom: 4px solid #4a6741; }
.st-sand { color: #af7e4e; border-bottom: 4px solid #af7e4e; }
.st-clay { color: #5a7d9a; border-bottom: 4px solid #5a7d9a; }

/* Order Card Modern */
.order-card { background: white; border-radius: 20px; padding: 18px; margin-bottom: 15px; border: 1px solid #f2f2f2; box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
.card-top { display: flex; justify-content: space-between; margin-bottom: 10px; }
.order-id { font-size: 0.8rem; font-weight: 700; color: #cbd5e1; }

.badge { font-size: 0.7rem; padding: 4px 10px; border-radius: 8px; font-weight: 800; }
.badge-sage { background: #e8f0e6; color: #4a6741; }
.badge-sand { background: #fdf2e9; color: #af7e4e; }
.badge-clay { background: #f1f6fa; color: #5a7d9a; }

.meja-name { font-size: 1.4rem; font-weight: 900; color: #334155; margin: 8px 0; }
.menu-list { background: #fcfcf9; padding: 12px; border-radius: 15px; margin-bottom: 15px; border: 1px solid #f8f8f2; }
.menu-item { font-size: 1rem; color: #475569; margin: 5px 0; padding-bottom: 5px; border-bottom: 1px solid #f1f5f9; }
.menu-item:last-child { border: none; }

/* Button Modern */
.btn-step { 
  width: 100%; padding: 14px; border-radius: 15px; border: none; 
  font-weight: 800; color: white; display: flex; align-items: center; justify-content: center; gap: 10px; cursor: pointer;
  transition: all 0.2s;
}
.btn-sage { background: #4a6741; }
.btn-clay { background: #5a7d9a; }
.btn-clay-outline { background: white; color: #5a7d9a; border: 2px solid #5a7d9a; }

.btn-step:hover { opacity: 0.9; transform: translateY(-2px); }
.btn-step:active { transform: translateY(0); }

.empty-state-mini { text-align: center; padding: 40px 20px; color: #94a3b8; font-style: italic; font-size: 0.9rem; }

@media (max-width: 1024px) {
  .kitchen-grid { grid-template-columns: 1fr; }
}

@media (max-width: 600px) {
  .stats-grid { grid-template-columns: 1fr; }
}
</style>