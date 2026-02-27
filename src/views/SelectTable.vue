<template>
  <ion-page>
    <div class="gacoan-header-slim">
      <div class="header-content">
        <span class="emoji">🌿</span>
        <h1 class="brand-title">Dapur Etam</h1>
      </div>
    </div>

    <ion-content class="bg-canvas">
      <div class="main-container">
        
        <h2 class="section-title">Silahkan Pilih Meja</h2>

        <div class="meja-grid">
          <div 
            v-for="meja in listMeja" 
            :key="meja.id" 
            class="card-meja"
            :class="{ 'is-booked': meja.status !== 'available' }"
            @click="handleSelectTable(meja)"
          >
            <div class="status-indicator" :class="meja.status">
              {{ meja.status === 'available' ? 'Kosong' : 'Terisi' }}
            </div>

            <div class="card-body">
              <div class="table-icon">
                <ion-icon :icon="gridOutline" v-if="meja.status === 'available'"></ion-icon>
                <ion-icon :icon="lockClosedOutline" v-else></ion-icon>
              </div>
              <h3 class="table-number">Meja {{ meja.nomor_meja }}</h3>
              <p class="table-cap">Kapasitas: {{ meja.kapasitas }} Orang</p>
            </div>
            
            <div class="card-footer-action" v-if="meja.status === 'available'">
              Pilih Meja
            </div>
          </div>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup>
import { IonPage, IonContent, IonIcon, toastController } from '@ionic/vue';
import { gridOutline, lockClosedOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const listMeja = ref([]);

const fetchMeja = async () => {
  try {
    const res = await axios.get('http://localhost/api/meja.php');
    listMeja.value = res.data;
  } catch (e) { 
    console.error("Gagal mengambil data meja:", e); 
  }
};

const handleSelectTable = (meja) => {
  if (meja.status === 'available') {
    localStorage.setItem('selected_meja_id', meja.id);
    localStorage.setItem('selected_meja_nomor', meja.nomor_meja);
    router.push('/order-menu');
  } else {
    showToast();
  }
};

const showToast = async () => {
  const toast = await toastController.create({
    message: 'Maaf, meja ini sedang digunakan.',
    duration: 1500,
    color: 'dark',
    position: 'bottom',
    mode: 'ios'
  });
  await toast.present();
};

onMounted(fetchMeja);
</script>

<style scoped>
/* Background disamakan dengan dashboard lainnya */
.bg-canvas { --background: #fdfdfb; }

/* 1. Header Slim Branding Sage */
.gacoan-header-slim {
  background: #ffffff;
  padding: 20px 0;
  text-align: center;
  border-bottom: 1px solid #f0f0f0;
}
.header-content { display: flex; justify-content: center; align-items: center; gap: 10px; }
.brand-title { 
  font-size: 1.4rem; 
  font-weight: 800; 
  margin: 0; 
  color: #4a6741; 
  letter-spacing: -0.5px;
}
.emoji { font-size: 1.5rem; }

/* 2. Container Layout */
.main-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px;
}

.section-title {
  font-size: 1.1rem;
  color: #334155;
  font-weight: 700;
  margin-bottom: 25px;
  text-align: center;
}

/* 3. Grid Responsif */
.meja-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

@media (max-width: 992px) {
  .meja-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (max-width: 768px) {
  .meja-grid { grid-template-columns: repeat(2, 1fr); gap: 15px; }
}

/* 4. Styling Kartu Meja (Identik dengan Card Dashboard) */
.card-meja {
  background: white;
  border-radius: 20px;
  padding: 30px 15px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #f1f5f9;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.card-meja:hover:not(.is-booked) {
  transform: translateY(-8px);
  box-shadow: 0 12px 25px rgba(74, 103, 65, 0.1);
  border-color: #4a6741;
}

/* Meja Terisi (Style Redup) */
.is-booked { 
  opacity: 0.7; 
  cursor: not-allowed; 
  background: #f8fafc; 
  border-style: dashed;
}

/* Ikon Meja */
.table-icon { 
  font-size: 40px; 
  margin-bottom: 12px; 
  color: #4a6741;
  background: #e8f0e6;
  width: 70px;
  height: 70px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 18px;
}

.is-booked .table-icon {
  background: #e2e8f0;
  color: #94a3b8;
}

.table-number { 
  font-size: 1.2rem; 
  font-weight: 800; 
  color: #1e293b; 
  margin: 5px 0; 
}

.table-cap { 
  font-size: 0.85rem; 
  color: #64748b; 
  margin: 0; 
}

/* Status Badge */
.status-indicator {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 10px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 8px;
  text-transform: uppercase;
}
.available { background: #e8f0e6; color: #4a6741; }
.booking { background: #fee2e2; color: #b91c1c; } /* Tetap merah untuk tanda terisi */

/* Action Hint */
.card-footer-action {
  margin-top: 20px;
  font-size: 0.8rem;
  font-weight: 700;
  color: #4a6741;
  background: #f0f7ef;
  padding: 6px 15px;
  border-radius: 10px;
}
</style>