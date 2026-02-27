<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="toolbar-etam">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin-dashboard" class="back-btn-etam"></ion-back-button>
        </ion-buttons>
        <ion-title class="header-title">Kelola Menu Etam</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding bg-light">
      <div class="header-flex">
        <div class="title-info">
          <h2 class="main-title">Daftar Menu</h2>
          <p class="sub-title">Terdapat {{ menuList.length }} sajian di Dapur Etam</p>
        </div>
        <ion-button class="btn-tambah" @click="openModal('add')">
          <ion-icon :icon="addOutline" slot="start"></ion-icon>
          Tambah Menu
        </ion-button>
      </div>

      <div class="menu-list-wrapper">
        <div v-for="item in menuList" :key="item.id" class="menu-item-card">
          <div class="item-thumb">
            <img v-if="item.foto" :src="'http://localhost/api/uploads/' + item.foto" />
            <div v-else class="no-img">No Img</div>
            <span class="cat-tag">{{ item.nama_kategori || 'Etam' }}</span>
          </div>
          
          <div class="item-details">
            <div class="detail-header">
              <h3 class="font-bold">{{ item.nama_menu }}</h3>
              <span :class="['status-pill', item.status === 'available' ? 'is-available' : 'is-soldout']">
                {{ item.status === 'available' ? 'Tersedia' : 'Habis' }}
              </span>
            </div>
            
            <p class="price-text">Rp {{ Number(item.harga).toLocaleString('id-ID') }}</p>
            <p class="stok-text">Stok: <strong>{{ item.stok }} porsi</strong></p>
            
            <div class="item-actions">
              <button class="action-btn edit" @click="openModal('edit', item)">
                <ion-icon :icon="createOutline"></ion-icon> Edit
              </button>
              <button class="action-btn delete" @click="deleteItem(item.id)">
                <ion-icon :icon="trashOutline"></ion-icon>
              </button>
            </div>
          </div>
        </div>

        <div v-if="menuList.length === 0" class="empty-state">
          <ion-icon :icon="alertCircleOutline" class="large-icon"></ion-icon>
          <p>Belum ada menu yang didaftarkan.</p>
        </div>
      </div>

      <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false" class="modal-etam">
        <div class="modal-wrapper">
          <div class="modal-header">
            <h2 class="modal-title">{{ isEdit ? 'Edit Menu Etam' : 'Tambah Menu Baru' }}</h2>
            <p>Lengkapi detail rasa dan ketersediaan menu</p>
          </div>

          <div class="modal-body">
            <div class="form-group">
              <label>Foto Menu</label>
              <div class="upload-container">
                <img v-if="imagePreview" :src="imagePreview" class="preview-box" />
                <div v-else class="placeholder-upload">
                   <ion-icon :icon="imageOutline"></ion-icon>
                   <p>Belum ada foto</p>
                </div>
                <input type="file" @change="onFileChange" accept="image/*" class="file-input" />
              </div>
            </div>

            <div class="form-group">
              <label>Nama Menu</label>
              <input v-model="form.nama_menu" type="text" placeholder="Contoh: Nasi Goreng Etam" class="custom-input" />
            </div>

            <div class="form-group">
              <label>Kategori</label>
              <select v-model="form.kategori_id" class="custom-select">
                <option :value="0" disabled>Pilih Kategori Menu</option>
                <option v-for="cat in kategoriList" :key="cat.id" :value="cat.id">
                  {{ cat.nama_kategori }}
                </option>
              </select>
            </div>

            <div class="grid-inputs">
              <div class="form-group">
                <label>Harga (Rp)</label>
                <input v-model="form.harga" type="number" class="custom-input" />
              </div>
              <div class="form-group">
                <label>Stok Harian</label>
                <input v-model="form.stok" type="number" class="custom-input" />
              </div>
            </div>

            <div class="form-group" v-if="isEdit">
              <label>Status Menu</label>
              <select v-model="form.status" class="custom-select">
                <option value="available">Tersedia</option>
                <option value="sold out">Habis / Kosong</option>
              </select>
            </div>

            <div class="form-group">
              <label>Deskripsi Rasa (Opsional)</label>
              <textarea v-model="form.deskripsi" rows="3" class="custom-textarea" placeholder="Ceritakan kelezatan menu ini..."></textarea>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-cancel" @click="isModalOpen = false">Batal</button>
            <button class="btn-save" @click="saveMenu">
              {{ isEdit ? 'Simpan Perubahan' : 'Tambahkan Menu' }}
            </button>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton, 
  IonIcon, IonButtons, IonBackButton, IonModal, alertController, toastController 
} from '@ionic/vue';
import { addOutline, trashOutline, createOutline, alertCircleOutline, imageOutline } from 'ionicons/icons';
import axios from 'axios';

interface Menu {
  id: number;
  nama_menu: string;
  kategori_id: number;
  nama_kategori?: string;
  harga: number;
  stok: number;
  status: string;
  deskripsi: string;
  foto?: string;
}

const menuList = ref<Menu[]>([]);
const kategoriList = ref<any[]>([]);
const isModalOpen = ref(false);
const isEdit = ref(false);
const selectedFile = ref<File | null>(null);
const imagePreview = ref<string | null>(null);

const form = ref<Partial<Menu>>({
  id: 0,
  nama_menu: '',
  harga: 0,
  kategori_id: 0,
  stok: 0,
  deskripsi: '',
  status: 'available'
});

const onFileChange = (e: any) => {
  const file = e.target.files[0];
  if (file) {
    selectedFile.value = file;
    imagePreview.value = URL.createObjectURL(file);
  }
};

const fetchKategori = async () => {
  try {
    const res = await axios.get('http://localhost/api/menu.php?type=kategori');
    kategoriList.value = res.data;
  } catch (err) { console.error(err); }
};

const fetchMenu = async () => {
  try {
    const res = await axios.get('http://localhost/api/menu.php');
    menuList.value = Array.isArray(res.data) ? res.data : [];
  } catch (err) { console.error(err); }
};

const openModal = (mode: 'add' | 'edit', data: any = null) => {
  isEdit.value = mode === 'edit';
  selectedFile.value = null;
  imagePreview.value = null;
  if (isEdit.value) {
    form.value = { ...data, kategori_id: Number(data.kategori_id) };
    if (data.foto) imagePreview.value = `http://localhost/api/uploads/${data.foto}`;
  } else {
    form.value = { id: 0, nama_menu: '', harga: 0, kategori_id: 0, stok: 0, deskripsi: '', status: 'available' };
  }
  isModalOpen.value = true;
};

const saveMenu = async () => {
  if (!form.value.nama_menu || form.value.kategori_id === 0) {
    const toast = await toastController.create({ message: "Nama & Kategori wajib diisi!", duration: 2000, color: 'warning' });
    return toast.present();
  }
  const formData = new FormData();
  formData.append('id', String(form.value.id));
  formData.append('nama_menu', form.value.nama_menu);
  formData.append('kategori_id', String(form.value.kategori_id));
  formData.append('harga', String(form.value.harga));
  formData.append('stok', String(form.value.stok));
  formData.append('deskripsi', form.value.deskripsi || '');
  formData.append('status', form.value.status || 'available');
  if (selectedFile.value) formData.append('foto', selectedFile.value);

  try {
    const action = isEdit.value ? 'update' : 'create';
    await axios.post(`http://localhost/api/menu.php?action=${action}`, formData);
    isModalOpen.value = false;
    fetchMenu();
    const toast = await toastController.create({ message: "Berhasil menyimpan menu Etam!", duration: 1500, color: 'dark' });
    toast.present();
  } catch (err) { alert("Gagal simpan data"); }
};

const deleteItem = async (id: number) => {
  const alert = await alertController.create({
    header: 'Hapus Menu?',
    message: 'Menu ini akan hilang permanen dari daftar Etam.',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      { 
        text: 'Hapus', 
        handler: async () => {
          await axios.delete(`http://localhost/api/menu.php?id=${id}`);
          fetchMenu();
        } 
      }
    ]
  });
  await alert.present();
};

onMounted(() => { fetchMenu(); fetchKategori(); });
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

.header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
.main-title { font-weight: 800; font-size: 1.6rem; color: #1e293b; margin: 0; }
.sub-title { color: #94a3b8; font-size: 0.85rem; margin: 4px 0 0; font-weight: 500; }

.btn-tambah {
  --background: #4a6741;
  --border-radius: 12px;
  font-weight: 700;
  --box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2);
}

/* Menu Card List */
.menu-list-wrapper { display: flex; flex-direction: column; gap: 15px; }

.menu-item-card {
  background: white; border-radius: 20px; padding: 12px;
  display: flex; gap: 15px; border: 1px solid #f1f5f9;
  box-shadow: 0 4px 15px rgba(0,0,0,0.02);
}

.item-thumb { 
  position: relative;
  width: 100px; height: 100px; border-radius: 16px; overflow: hidden; background: #f8fafc;
}
.item-thumb img { width: 100%; height: 100%; object-fit: cover; }
.no-img { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #cbd5e1; font-size: 0.7rem; }
.cat-tag {
  position: absolute; bottom: 0; left: 0; right: 0; background: rgba(74, 103, 65, 0.85);
  color: white; font-size: 0.6rem; text-align: center; padding: 3px; font-weight: 700;
}

.item-details { flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
.detail-header { display: flex; justify-content: space-between; align-items: flex-start; }
.detail-header h3 { margin: 0; font-size: 1rem; font-weight: 800; color: #1e293b; }

.price-text { color: #4a6741; font-weight: 800; font-size: 1.1rem; margin: 5px 0 0; }
.stok-text { margin: 2px 0 0; color: #64748b; font-size: 0.8rem; }

.status-pill {
  font-size: 0.65rem; font-weight: 800; padding: 4px 10px; border-radius: 8px; text-transform: uppercase;
}
.is-available { background: #e8f0e6; color: #4a6741; }
.is-soldout { background: #fff1f1; color: #ef4444; }

/* Perbaikan biar tombol tidak kepanjangan */
.item-actions { 
  display: flex; 
  gap: 8px; 
  margin-top: 10px; 
  justify-content: flex-start; /* Tombol akan rapi ke kiri */
}

.action-btn {
  padding: 8px 16px; /* Tambah padding samping agar proporsional */
  border-radius: 10px; 
  border: none; 
  font-weight: 700; 
  font-size: 0.8rem;
  display: flex; 
  align-items: center; 
  gap: 5px; 
  cursor: pointer; 
  transition: 0.2s;
  width: auto; /* Pastikan lebarnya sesuai isi saja */
}

.action-btn.edit { 
  background: #f1f6fa; 
  color: #475569; 
  /* flex: 1;  <-- HAPUS ATAU KOMENTARI BARIS INI */
}

.action-btn.delete { 
  background: #fff1f1; 
  color: #ef4444; 
}

/* Modal Custom Sage */
.modal-etam { --height: 90%; --width: 90%; --max-width: 480px; --border-radius: 24px; }
.modal-wrapper { background: white; height: 100%; display: flex; flex-direction: column; overflow: hidden; }
.modal-header { padding: 25px 30px 10px; }
.modal-title { margin: 0; font-weight: 800; color: #1e293b; }
.modal-header p { margin: 5px 0 0; color: #94a3b8; font-size: 0.85rem; }

.modal-body { padding: 15px 30px; flex: 1; overflow-y: auto; }
.modal-footer { padding: 20px 30px 30px; display: flex; gap: 12px; border-top: 1px solid #f1f5f9; }

.form-group { margin-bottom: 18px; }
.form-group label { display: block; font-weight: 700; color: #64748b; margin-bottom: 8px; font-size: 0.9rem; }

.custom-input, .custom-select, .custom-textarea {
  width: 100%; padding: 14px; border-radius: 12px; border: 1.5px solid #f1f5f9; 
  font-size: 1rem; color: #1e293b !important; background: #f8fafc; outline: none; font-weight: 600;
}
.custom-input:focus { border-color: #4a6741; background: white; }

.grid-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }

.upload-container { display: flex; flex-direction: column; align-items: center; gap: 10px; }
.preview-box { width: 100%; height: 160px; object-fit: cover; border-radius: 16px; border: 2px dashed #e2e8f0; }
.placeholder-upload {
  width: 100%; height: 160px; border: 2px dashed #e2e8f0; border-radius: 16px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; color: #cbd5e1;
}
.placeholder-upload ion-icon { font-size: 3rem; margin-bottom: 8px; }
.file-input { font-size: 0.8rem; background: transparent; border: none; padding: 0; }

.btn-cancel { flex: 1; padding: 14px; border-radius: 12px; background: #f1f5f9; color: #64748b; font-weight: 700; border: none; }
.btn-save { flex: 2; padding: 14px; border-radius: 12px; background: #4a6741; color: white; font-weight: 800; border: none; box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2); }

.empty-state { text-align: center; padding: 50px 20px; color: #cbd5e1; }
.large-icon { font-size: 4rem; margin-bottom: 15px; }
</style>