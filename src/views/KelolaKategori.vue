<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="toolbar-etam"> 
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin-dashboard" class="back-btn-etam"></ion-back-button>
        </ion-buttons>
        <ion-title class="header-title">Kelola Kategori</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding bg-light">
      <div class="header-section">
        <div>
          <h2 class="title-text">Kategori Menu</h2>
          <p class="subtitle">Dapur Etam memiliki {{ listKategori.length }} kategori aktif</p>
        </div>
        <ion-button class="btn-tambah" @click="openModal('tambah')">
          <ion-icon slot="start" :icon="addOutline"></ion-icon> 
          Tambah Baru
        </ion-button>
      </div>

      <div class="kategori-grid">
        <div v-for="kat in listKategori" :key="kat.id" class="kategori-card">
          <div class="kat-icon-circle">
            <ion-icon :icon="pricetagOutline"></ion-icon>
          </div>
          <h3 class="kat-name">{{ kat.nama_kategori }}</h3>
          
          <div class="card-actions">
            <button class="action-btn edit" @click="openModal('edit', kat)">
              <ion-icon :icon="createOutline"></ion-icon> Edit
            </button>
            <button class="action-btn delete" @click="confirmDelete(kat.id)">
              <ion-icon :icon="trashOutline"></ion-icon>
            </button>
          </div>
        </div>
      </div>

      <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false" class="modal-etam">
        <div class="modal-wrapper">
          <h2 class="modal-title">{{ modalMode === 'tambah' ? 'Tambah Kategori' : 'Edit Kategori' }}</h2>
          
          <div class="form-body">
            <div class="custom-input-group">
              <label>Nama Kategori</label>
              <input 
                v-model="formData.nama_kategori" 
                type="text" 
                placeholder="Contoh: Makanan Penutup"
              />
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="isModalOpen = false">Batal</button>
            <button class="btn-save" @click="saveKategori">
              {{ modalMode === 'tambah' ? 'Tambah' : 'Simpan Perubahan' }}
            </button>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, IonIcon, 
  IonButtons, IonBackButton, IonModal, alertController, toastController 
} from '@ionic/vue';
import { addOutline, createOutline, trashOutline, pricetagOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import axios from 'axios';

const listKategori = ref<any[]>([]);
const isModalOpen = ref(false);
const modalMode = ref('tambah');
const formData = ref({ id: '', nama_kategori: '' });

const fetchKategori = async () => {
  try {
    const res = await axios.get('http://localhost/api/kategori.php');
    listKategori.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) { console.error(err); }
};

const openModal = (mode: string, data?: any) => {
  modalMode.value = mode;
  formData.value = mode === 'edit' && data ? { ...data } : { id: '', nama_kategori: '' };
  isModalOpen.value = true;
};

const saveKategori = async () => {
  if (!formData.value.nama_kategori) return showToast("Nama kategori wajib diisi!");

  try {
    const res = await axios.post('http://localhost/api/kategori.php', {
      action: modalMode.value === 'tambah' ? 'insert' : 'update',
      ...formData.value
    });
    if (res.data.status === 'success') {
      isModalOpen.value = false;
      fetchKategori();
      showToast("Berhasil disimpan ke Dapur Etam!");
    }
  } catch (err) { console.error(err); }
};

const confirmDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Hapus Kategori?',
    message: 'Menu dalam kategori ini mungkin tidak akan terfilter dengan benar.',
    cssClass: 'custom-alert-etam',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      { 
        text: 'Hapus', 
        cssClass: 'alert-btn-delete',
        handler: async () => {
          await axios.post('http://localhost/api/kategori.php', { action: 'delete', id });
          fetchKategori();
        } 
      }
    ]
  });
  await alert.present();
};

const showToast = async (msg: string) => {
  const toast = await toastController.create({ message: msg, duration: 1500, color: 'dark', mode: 'ios' });
  await toast.present();
};

onMounted(fetchKategori);
</script>

<style scoped>
.bg-light { --background: #fdfdfb; }

/* Toolbar Styling */
.toolbar-etam {
  --background: #ffffff;
  --border-color: #f1f5f9;
  color: #4a6741;
}
.header-title { font-weight: 800; font-size: 1.1rem; }
.back-btn-etam { --color: #4a6741; }

.header-section { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 25px; 
  padding-top: 10px;
}
.title-text { font-weight: 800; color: #1e293b; margin: 0; font-size: 1.5rem; }
.subtitle { color: #94a3b8; margin: 4px 0 0; font-size: 0.85rem; font-weight: 500; }

.btn-tambah {
  --background: #4a6741;
  --border-radius: 12px;
  font-weight: 700;
  --box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2);
}

/* Grid & Cards */
.kategori-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); 
  gap: 15px; 
}

.kategori-card {
  background: white; 
  border-radius: 20px; 
  padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.02); 
  text-align: center;
  border: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.kat-icon-circle {
  width: 50px;
  height: 50px;
  background: #f0f7ef;
  color: #4a6741;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin-bottom: 12px;
}

.kat-name { font-weight: 800; color: #1e293b; margin: 0 0 15px 0; font-size: 1rem; }

.card-actions { display: flex; gap: 8px; width: 100%; }
.action-btn {
  padding: 10px; border-radius: 10px; border: none; font-weight: 700;
  display: flex; align-items: center; justify-content: center; gap: 5px; cursor: pointer;
  transition: 0.2s;
}
.edit { flex: 3; background: #e8f0e6; color: #4a6741; }
.delete { flex: 1; background: #fff1f1; color: #ef4444; }
.action-btn:active { transform: scale(0.95); }

/* Modal Styling */
.modal-etam { --height: auto; --width: 90%; --max-width: 400px; --border-radius: 24px; }
.modal-wrapper { padding: 30px; background: white; }
.modal-title { margin: 0 0 25px 0; font-weight: 800; color: #1e293b; font-size: 1.3rem; }

.custom-input-group label { display: block; font-weight: 700; color: #64748b; margin-bottom: 10px; font-size: 0.9rem; }
.custom-input-group input {
  width: 100%; padding: 14px; border: 1.5px solid #f1f5f9; border-radius: 12px;
  background: #f8fafc !important; color: #1e293b !important; font-weight: 600;
  outline: none;
}
.custom-input-group input:focus { border-color: #4a6741; background: white !important; }

.modal-footer { display: flex; gap: 12px; margin-top: 30px; }
.btn-cancel { flex: 1; padding: 14px; border-radius: 12px; border: 1.5px solid #f1f5f9; background: white; color: #64748b; font-weight: 700; }
.btn-save { flex: 2; padding: 14px; border-radius: 12px; border: none; background: #4a6741; color: white; font-weight: 800; box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2); }
</style>