<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="toolbar-etam">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin-dashboard" class="back-btn-etam"></ion-back-button>
        </ion-buttons>
        <ion-title class="header-title">Update Stok Harian</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding bg-light">
      <div class="header-section">
        <div>
          <h2 class="title-text">Persediaan Etam</h2>
          <p class="subtitle">Update ketersediaan porsi menu hari ini</p>
        </div>
        <ion-button class="btn-save-all" @click="saveAllUpdates" :disabled="isLoading">
          <ion-icon slot="start" :icon="saveOutline"></ion-icon>
          Simpan Semua
        </ion-button>
      </div>

      <div v-if="isLoading" class="ion-text-center ion-padding loading-box">
        <ion-spinner name="crescent"></ion-spinner>
        <p>Sinkronisasi data...</p>
      </div>

      <div v-else-if="listGroupedMenu.length === 0" class="empty-box">
        <ion-icon :icon="alertCircleOutline" class="large-icon"></ion-icon>
        <p>Daftar menu belum tersedia.</p>
        <ion-button fill="clear" class="btn-refresh" @click="fetchStok">Segarkan Halaman</ion-button>
      </div>

      <div v-else v-for="group in listGroupedMenu" :key="group.kategori" class="category-section">
        <div class="category-header">
          <h3 class="category-title">{{ group.kategori }}</h3>
          <div class="category-line"></div>
        </div>
        
        <div class="stok-grid">
          <div v-for="menu in group.items" :key="menu.id" class="stok-card">
            <div class="card-body">
              <label class="menu-name">{{ menu.nama_menu }}</label>
              
              <div class="input-wrapper">
                <span class="label-unit">Porsi</span>
                <input 
                  type="number" 
                  v-model.number="menu.stok_baru" 
                  class="native-stok-input"
                  min="0"
                  placeholder="0"
                />
              </div>
              
              <div class="prev-info">
                <span>Sebelumnya: <strong>{{ menu.stok }}</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButton, IonIcon, IonButtons, IonBackButton, toastController, IonSpinner 
} from '@ionic/vue';
import { saveOutline, alertCircleOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import axios from 'axios';

const listGroupedMenu = ref<any[]>([]);
const isLoading = ref(true);

const fetchStok = async () => {
  isLoading.value = true;
  try {
    const res = await axios.get('http://localhost/api/update_stok.php');
    listGroupedMenu.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) {
    showToast("Gagal mengambil data", "danger");
  } finally {
    isLoading.value = false;
  }
};

const saveAllUpdates = async () => {
  const updates: any[] = [];
  listGroupedMenu.value.forEach(group => {
    group.items.forEach((item: any) => {
      updates.push({ id: item.id, stok_baru: item.stok_baru });
    });
  });

  if (updates.length === 0) return;

  isLoading.value = true;
  try {
    const res = await axios.post('http://localhost/api/update_stok.php', { updates });
    if (res.data.status === 'success') {
      await showToast("Stok berhasil diperbarui!", "success");
      await fetchStok();
    }
  } catch (err) {
    showToast("Kesalahan jaringan", "danger");
  } finally {
    isLoading.value = false;
  }
};

const showToast = async (msg: string, color: string) => {
  const toast = await toastController.create({
    message: msg,
    duration: 2000,
    color: color === 'success' ? 'dark' : 'danger',
    position: 'top',
    mode: 'ios'
  });
  await toast.present();
};

onMounted(fetchStok);
</script>

<style scoped>
.bg-light { --background: #fdfdfb; }

/* Toolbar Etam */
.toolbar-etam {
  --background: #ffffff;
  --border-color: #f1f5f9;
  color: #4a6741;
}
.header-title { font-weight: 800; font-size: 1.1rem; }
.back-btn-etam { --color: #4a6741; }

/* Header Section */
.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 1px dashed #e2e8f0;
}
.title-text { font-weight: 800; color: #1e293b; margin: 0; font-size: 1.4rem; }
.subtitle { color: #94a3b8; margin: 4px 0 0; font-size: 0.85rem; font-weight: 500; }

.btn-save-all {
  --background: #4a6741;
  --border-radius: 12px;
  font-weight: 700;
  --box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2);
}

/* Kategori Section */
.category-section { margin-bottom: 30px; }
.category-header { display: flex; align-items: center; gap: 15px; margin-bottom: 15px; }
.category-title {
  font-weight: 800;
  color: #4a6741;
  font-size: 1rem;
  margin: 0;
  white-space: nowrap;
  text-transform: uppercase;
  letter-spacing: 1px;
}
.category-line { height: 1px; background: #e2e8f0; width: 100%; }

/* Grid Stok */
.stok-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 15px;
}

/* Card Stok Sage Style */
.stok-card {
  background: white;
  border-radius: 20px;
  padding: 18px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.02);
  border: 1px solid #f1f5f9;
  transition: all 0.2s ease;
}
.stok-card:focus-within {
  border-color: #4a6741;
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(74, 103, 65, 0.08);
}

.menu-name {
  display: block;
  font-weight: 700;
  font-size: 0.9rem;
  margin-bottom: 12px;
  color: #1e293b;
  height: 38px;
  overflow: hidden;
  line-height: 1.3;
}

/* Input Wrapper */
.input-wrapper {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f8fafc;
  padding: 10px 14px;
  border-radius: 14px;
  border: 1.5px solid #f1f5f9;
  transition: 0.2s;
}
.input-wrapper:focus-within {
  background: white;
  border-color: #4a6741;
}

.label-unit { font-size: 0.7rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; }

.native-stok-input {
  width: 100%;
  border: none;
  background: transparent;
  font-weight: 800;
  font-size: 1.2rem;
  color: #1e293b !important;
  text-align: right;
  outline: none;
}

/* Info Prev Stok */
.prev-info {
  margin-top: 12px;
  font-size: 0.75rem;
  color: #94a3b8;
  text-align: center;
  font-weight: 500;
}
.prev-info strong { color: #4a6741; }

/* States */
.loading-box, .empty-box { padding: 80px 20px; text-align: center; color: #cbd5e1; }
.loading-box ion-spinner { --color: #4a6741; width: 40px; height: 40px; }
.large-icon { font-size: 80px; margin-bottom: 20px; opacity: 0.5; }
.btn-refresh { --color: #4a6741; font-weight: 700; }

@media (max-width: 400px) {
  .stok-grid { grid-template-columns: 1fr 1fr; gap: 10px; }
  .stok-card { padding: 14px; }
}
</style>