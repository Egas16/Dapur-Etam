<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="toolbar-etam">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin-dashboard" class="back-btn-etam"></ion-back-button>
        </ion-buttons>
        <ion-title class="header-title">Tim Dapur Etam</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding bg-light">
      <div class="header-section">
        <div>
          <h2 class="title-text">Daftar Pegawai</h2>
          <p class="subtitle">Total: {{ listPegawai.length }} tim bergabung</p>
        </div>
        <ion-button class="btn-tambah" @click="openModal('tambah')">
          <ion-icon slot="start" :icon="addOutline"></ion-icon> 
          Tambah Pegawai
        </ion-button>
      </div>

      <div class="table-container">
        <div class="table-responsive">
          <table class="custom-table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Role</th>
                <th>Username</th>
                <th class="ion-text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in listPegawai" :key="p.id">
                <td class="font-bold">{{ p.nama_karyawan }}</td>
                <td>
                  <span :class="['role-badge', p.role.toLowerCase()]">{{ p.role }}</span>
                </td>
                <td class="username-text">{{ p.username }}</td>
                <td class="ion-text-center">
                  <div class="action-btns-row">
                    <button class="small-action-btn edit" @click="openModal('edit', p)">
                      <ion-icon :icon="createOutline"></ion-icon>
                    </button>
                    <button class="small-action-btn delete" @click="confirmDelete(p.id)">
                      <ion-icon :icon="trashOutline"></ion-icon>
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="listPegawai.length === 0">
                <td colspan="4" class="empty-row">Belum ada pegawai terdaftar</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false" class="modal-etam">
        <div class="modal-wrapper">
          <h2 class="modal-title">{{ modalMode === 'tambah' ? 'Tambah Pegawai' : 'Edit Pegawai' }}</h2>
          
          <div class="form-body">
            <div class="custom-input-group">
              <label>Nama Lengkap</label>
              <input v-model="formData.nama_karyawan" type="text" placeholder="Masukkan nama..." />
            </div>

            <div class="custom-input-group">
              <label>Role / Jabatan</label>
              <select v-model="formData.role">
                <option value="Admin">Admin</option>
                <option value="Kasir">Kasir</option>
                <option value="Dapur">Dapur</option>
              </select>
            </div>

            <div class="custom-input-group">
              <label>Username</label>
              <input v-model="formData.username" type="text" placeholder="Username untuk login" />
            </div>

            <div class="custom-input-group">
              <label>Password {{ modalMode === 'edit' ? '(Kosongkan jika tidak diubah)' : '' }}</label>
              <input v-model="formData.password" type="password" placeholder="******" />
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="isModalOpen = false">Batal</button>
            <button class="btn-save" @click="savePegawai">
              {{ modalMode === 'tambah' ? 'Daftarkan' : 'Simpan Perubahan' }}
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
import { addOutline, createOutline, trashOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import axios from 'axios';

const listPegawai = ref<any[]>([]);
const isModalOpen = ref(false);
const modalMode = ref('tambah');
const formData = ref({ id: '', nama_karyawan: '', role: 'Kasir', username: '', password: '' });

const fetchPegawai = async () => {
  try {
    const res = await axios.get('http://localhost/api/pegawai.php');
    listPegawai.value = res.data;
  } catch (err) { console.error(err); }
};

const openModal = (mode: string, data?: any) => {
  modalMode.value = mode;
  formData.value = mode === 'edit' && data 
    ? { ...data, password: '' } 
    : { id: '', nama_karyawan: '', role: 'Kasir', username: '', password: '' };
  isModalOpen.value = true;
};

const savePegawai = async () => {
  if (!formData.value.nama_karyawan || !formData.value.username) return;
  if (modalMode.value === 'tambah' && !formData.value.password) return;

  try {
    const res = await axios.post('http://localhost/api/pegawai.php', {
      action: modalMode.value === 'tambah' ? 'insert' : 'update',
      ...formData.value
    });
    if (res.data.status === 'success') {
      isModalOpen.value = false;
      fetchPegawai();
      const toast = await toastController.create({ message: "Data pegawai diperbarui!", duration: 1500, color: 'dark' });
      toast.present();
    }
  } catch (err) { console.error(err); }
};

const confirmDelete = async (id: number) => {
  const alert = await alertController.create({
    header: 'Hapus Pegawai?',
    message: 'Akses login pegawai ini akan dicabut permanen.',
    cssClass: 'custom-alert-etam',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      { text: 'Hapus', cssClass: 'alert-btn-delete', handler: async () => {
          await axios.post('http://localhost/api/pegawai.php', { action: 'delete', id });
          fetchPegawai();
      }}
    ]
  });
  await alert.present();
};

onMounted(fetchPegawai);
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

.header-section { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.title-text { font-weight: 800; color: #1e293b; margin: 0; font-size: 1.5rem; }
.subtitle { color: #94a3b8; font-size: 0.85rem; margin-top: 4px; }

.btn-tambah {
  --background: #4a6741;
  --border-radius: 12px;
  font-weight: 700;
  --box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2);
}

/* Table Styling Modern */
.table-container { 
  background: white; border-radius: 20px; 
  box-shadow: 0 4px 15px rgba(0,0,0,0.02); 
  overflow: hidden; border: 1px solid #f1f5f9;
}
.table-responsive { overflow-x: auto; }
.custom-table { width: 100%; border-collapse: collapse; }
.custom-table th { 
  background: #f8fafc; padding: 18px 15px; text-align: left; 
  font-size: 0.85rem; color: #64748b; font-weight: 700; text-transform: uppercase;
}
.custom-table td { padding: 15px; border-bottom: 1px solid #f8fafc; font-size: 0.95rem; color: #1e293b; }
.username-text { color: #64748b; font-family: monospace; }

/* Role Badges Sage Style */
.role-badge { padding: 5px 12px; border-radius: 8px; font-size: 0.75rem; font-weight: 800; text-transform: uppercase; }
.role-badge.admin { background: #e8f0e6; color: #4a6741; }
.role-badge.kasir { background: #e0f2fe; color: #0369a1; }
.role-badge.dapur { background: #fef3c7; color: #b45309; }

/* Aksi Button row */
.action-btns-row { display: flex; gap: 8px; justify-content: center; }
.small-action-btn {
  border: none; width: 35px; height: 35px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem; cursor: pointer; transition: 0.2s;
}
.small-action-btn.edit { background: #f1f6fa; color: #475569; }
.small-action-btn.delete { background: #fff1f1; color: #ef4444; }
.small-action-btn:active { transform: scale(0.9); }

/* Modal Etam */
.modal-etam { --height: auto; --width: 90%; --max-width: 420px; --border-radius: 24px; }
.modal-wrapper { padding: 30px; background: white; }
.modal-title { margin-bottom: 25px; font-weight: 800; color: #1e293b; font-size: 1.3rem; }

.custom-input-group { margin-bottom: 20px; }
.custom-input-group label { display: block; font-weight: 700; margin-bottom: 8px; color: #64748b; font-size: 0.9rem; }
.custom-input-group input, .custom-input-group select {
  width: 100%; padding: 14px; border: 1.5px solid #f1f5f9; border-radius: 12px;
  background: #f8fafc !important; color: #1e293b !important; font-weight: 600; outline: none;
}
.custom-input-group input:focus { border-color: #4a6741; background: white !important; }

.modal-footer { display: flex; gap: 12px; margin-top: 30px; }
.btn-cancel { flex: 1; padding: 14px; border: 1.5px solid #f1f5f9; border-radius: 12px; background: white; color: #64748b; font-weight: 700; }
.btn-save { flex: 2; padding: 14px; border: none; border-radius: 12px; background: #4a6741; color: white; font-weight: 800; box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2); }

.empty-row { text-align: center; padding: 30px; color: #94a3b8; font-style: italic; }
</style>