<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="toolbar-etam">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin-dashboard" class="back-btn-etam"></ion-back-button>
        </ion-buttons>
        <ion-title class="header-title">Kelola Meja</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding bg-light">
      <div class="header-section">
        <div>
          <h2 class="title-text">Area Makan</h2>
          <p class="subtitle">Terdapat {{ listMeja.length }} meja di Dapur Etam</p>
        </div>
        <ion-button class="btn-tambah" @click="openModal('tambah')">
          <ion-icon slot="start" :icon="addOutline"></ion-icon> 
          Tambah Meja
        </ion-button>
      </div>

      <div class="meja-grid">
        <div v-for="meja in listMeja" :key="meja.id" class="meja-card">
          <div class="card-top">
            <div class="meja-icon-box">
              <ion-icon :icon="gridOutline"></ion-icon>
            </div>
            <div class="meja-info">
              <h3>Meja {{ meja.nomor_meja }}</h3>
              <span :class="['status-pill', meja.status === 'available' ? 'is-available' : 'is-booking']">
                {{ meja.status === 'available' ? 'Tersedia' : 'Terisi' }}
              </span>
            </div>
          </div>
          
          <div class="card-detail">
            <p><ion-icon :icon="peopleOutline"></ion-icon> Kapasitas: <strong>{{ meja.kapasitas }} orang</strong></p>
          </div>

          <div class="card-actions">
            <button class="action-btn edit" @click="openModal('edit', meja)">
              <ion-icon :icon="createOutline"></ion-icon> Edit
            </button>
            <button class="action-btn delete" @click="confirmDelete(meja.id)">
              <ion-icon :icon="trashOutline"></ion-icon>
            </button>
          </div>
        </div>
      </div>

      <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false" class="modal-etam">
        <div class="modal-wrapper">
          <h2 class="modal-title">{{ modalMode === 'tambah' ? 'Tambah Meja' : 'Edit Meja' }}</h2>
          
          <div class="form-body">
            <div class="custom-input-group">
              <label>Nomor Meja</label>
              <input v-model="formData.nomor_meja" type="text" placeholder="Contoh: A01" />
            </div>

            <div class="custom-input-group">
              <label>Kapasitas (Orang)</label>
              <input v-model="formData.kapasitas" type="number" placeholder="Contoh: 4" />
            </div>

            <div v-if="modalMode === 'edit'" class="custom-input-group">
              <label>Status Meja</label>
              <select v-model="formData.status">
                <option value="available">Tersedia</option>
                <option value="booking">Booking / Terisi</option>
              </select>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="isModalOpen = false">Batal</button>
            <button class="btn-save" @click="saveMeja">
               <ion-icon slot="start" :icon="saveOutline" style="margin-right: 8px;"></ion-icon>
               Simpan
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
import { addOutline, createOutline, trashOutline, gridOutline, peopleOutline, saveOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import axios from 'axios';

const listMeja = ref<any[]>([]);
const isModalOpen = ref(false);
const modalMode = ref('tambah');
const formData = ref({ id: '', nomor_meja: '', kapasitas: '', status: 'available' });

const fetchMeja = async () => {
  try {
    const res = await axios.get('http://localhost/api/meja.php');
    listMeja.value = Array.isArray(res.data) ? res.data : (res.data.data ?? []);
  } catch (err) { 
    console.error("Fetch Error:", err); 
  }
};

const openModal = (mode: string, data?: any) => {
  modalMode.value = mode;
  if (mode === 'edit' && data) {
    formData.value = { ...data };
  } else {
    formData.value = { id: '', nomor_meja: '', kapasitas: '', status: 'available' };
  }
  isModalOpen.value = true;
};

const saveMeja = async () => {
  if (!formData.value.nomor_meja || !formData.value.kapasitas) {
    return showToast("Mohon lengkapi data meja!");
  }
  
  const action = modalMode.value === 'tambah' ? 'insert' : 'update';
  try {
    const res = await axios.post('http://localhost/api/meja.php', {
      action: action,
      ...formData.value
    });
    
    if (res.data.status === 'success') {
      isModalOpen.value = false;
      fetchMeja();
      showToast("Data meja berhasil diperbarui!");
    }
  } catch (err) { 
    showToast("Gagal menyimpan data.");
  }
};

const confirmDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Hapus Meja',
    message: 'Data meja ini akan dihapus permanen dari sistem.',
    cssClass: 'custom-alert-etam',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      { 
        text: 'Hapus', 
        cssClass: 'alert-btn-delete',
        handler: async () => {
          await axios.post('http://localhost/api/meja.php', { action: 'delete', id });
          fetchMeja();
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

onMounted(fetchMeja);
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

.header-section { 
  display: flex; 
  justify-content: space-between; 
  align-items: center; 
  margin-bottom: 25px; 
}
.title-text { font-weight: 800; color: #1e293b; margin: 0; font-size: 1.5rem; }
.subtitle { margin: 4px 0 0; color: #94a3b8; font-size: 0.85rem; }

.btn-tambah {
  --background: #4a6741;
  --border-radius: 12px;
  font-weight: 700;
  --box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2);
}

/* Grid Meja */
.meja-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }

/* Card Styling */
.meja-card {
  background: white; border-radius: 20px; padding: 20px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.02); border: 1px solid #f1f5f9;
}

.card-top { display: flex; align-items: center; gap: 15px; }

.meja-icon-box {
  width: 50px; height: 50px; background: #f0f7ef; color: #4a6741;
  display: flex; align-items: center; justify-content: center;
  border-radius: 15px; font-size: 1.5rem;
}

.meja-info h3 { margin: 0; font-size: 1.2rem; font-weight: 800; color: #1e293b; }

.status-pill {
  font-size: 0.7rem; font-weight: 800; padding: 4px 12px; border-radius: 8px;
  text-transform: uppercase; display: inline-block; margin-top: 6px;
}
.is-available { background: #e8f0e6; color: #4a6741; }
.is-booking { background: #fef3c7; color: #d97706; }

.card-detail { border-top: 1px dashed #f1f5f9; padding-top: 15px; margin-top: 15px; }
.card-detail p { margin: 0; color: #64748b; font-size: 0.9rem; display: flex; align-items: center; gap: 8px; font-weight: 500; }

/* Actions */
.card-actions { display: flex; gap: 10px; margin-top: 18px; }
.action-btn {
  padding: 11px; border-radius: 12px; border: none;
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-weight: 700; font-size: 0.85rem; cursor: pointer; transition: 0.2s;
}
.edit { flex: 3; background: #f1f6fa; color: #475569; }
.delete { flex: 1; background: #fff1f1; color: #ef4444; }

/* Modal Sage */
.modal-etam { --height: auto; --width: 90%; --max-width: 400px; --border-radius: 24px; }
.modal-wrapper { padding: 30px; background: white; }
.modal-title { margin: 0 0 25px 0; font-size: 1.3rem; font-weight: 800; color: #1e293b; }

.form-body { display: flex; flex-direction: column; gap: 18px; }

.custom-input-group label {
  display: block; font-weight: 700; color: #64748b; font-size: 0.9rem; margin-bottom: 8px;
}

.custom-input-group input, 
.custom-input-group select {
  width: 100%; padding: 14px; border: 1.5px solid #f1f5f9; border-radius: 12px; 
  font-size: 1rem; background: #f8fafc !important; color: #1e293b !important;
  font-weight: 600; outline: none;
}

.custom-input-group input:focus, 
.custom-input-group select:focus {
  border-color: #4a6741; background: #ffffff !important;
}

.modal-footer { display: flex; gap: 12px; margin-top: 30px; }
.btn-cancel { flex: 1; padding: 14px; border-radius: 12px; background: #f1f5f9; color: #64748b; border: none; font-weight: 700; }
.btn-save { 
  flex: 2; padding: 14px; border-radius: 12px; background: #4a6741; color: white; 
  border: none; font-weight: 800; display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2);
}

@media (max-width: 600px) {
  .meja-grid { grid-template-columns: 1fr; }
}
</style>