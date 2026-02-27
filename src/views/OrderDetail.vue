<template>
  <ion-page>
    <div class="header-detail">
      <div class="header-content">
        <div class="back-link" @click="goHome">
          <ion-icon :icon="chevronBackOutline"></ion-icon>
          Kembali ke Menu
        </div>
        <h1>Detail Pesanan</h1>
        <p class="order-id">#ORD-{{ orderId }}</p>
      </div>
    </div>

    <ion-content class="bg-light">
      <div class="container-detail">
        
        <div class="status-wait-card">
          <div class="icon-circle">
            <ion-icon :icon="timeOutline"></ion-icon>
          </div>
          <h2>Menunggu Konfirmasi</h2>
          <p>Silakan tunjukkan barcode ini ke kasir untuk proses pembayaran</p>
        </div>

        <div class="barcode-card">
          <h3 class="card-title-center">QR Code Pesanan</h3>
          <div class="qr-wrapper">
            <img :src="'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=' + orderId" alt="QR Code" />
          </div>
          <p class="qr-hint">Scan di meja kasir untuk mengaktifkan antrian dapur</p>
        </div>

        <div class="info-card">
          <h3 class="info-title">Informasi Pesanan</h3>
          <div class="info-row">
            <span class="label">Nomor Meja</span>
            <span class="value-badge">{{ nomorMeja ? 'Meja ' + nomorMeja : '...' }}</span>
          </div>
          
          <div class="divider"></div>
          
          <p class="section-subtitle">Daftar Menu</p>
          <div v-for="(item, index) in items" :key="index" class="item-list">
            <div class="item-name-box">
              <span class="item-name">{{ item.nama_menu }}</span>
              <span class="item-qty">x{{ item.jumlah }}</span>
            </div>
            <span class="item-price">Rp {{ (item.harga * item.jumlah).toLocaleString('id-ID') }}</span>
          </div>

          <div class="divider"></div>

          <div class="total-row">
            <span class="total-label">Total Pembayaran</span>
            <span class="total-value">Rp {{ totalBayar.toLocaleString('id-ID') }}</span>
          </div>
        </div>

        <div class="info-card">
          <h3 class="info-title">Status Pesanan</h3>
          <div class="status-timeline">
            <div class="status-step active">
              <div class="dot"><ion-icon :icon="checkmarkOutline"></ion-icon></div>
              <div class="status-text">
                <span class="status-main">Pesanan Terkirim</span>
                <span class="status-sub">Menunggu konfirmasi kasir</span>
              </div>
            </div>
            <div class="status-step">
              <div class="dot"></div>
              <div class="status-text">
                <span class="status-main">Dikonfirmasi</span>
              </div>
            </div>
            <div class="status-step">
              <div class="dot"></div>
              <div class="status-text">
                <span class="status-main">Sedang Dimasak</span>
              </div>
            </div>
            <div class="status-step">
              <div class="dot"></div>
              <div class="status-text">
                <span class="status-main">Selesai</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonIcon } from '@ionic/vue';
import { chevronBackOutline, timeOutline, checkmarkOutline } from 'ionicons/icons';
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();

const orderId = ref(route.params.id);
const nomorMeja = ref('');
const items = ref<any[]>([]);
const totalBayar = ref(0);

const fetchOrderDetail = async () => {
  try {
    const res = await axios.get(`http://localhost/api/detail.php?id=${orderId.value}`);
    if (res.data.status === 'success') {
      nomorMeja.value = res.data.nomor_meja;
      items.value = res.data.items;
      totalBayar.value = res.data.total_bayar;
    }
  } catch (err) {
    console.error("Gagal load detail");
  }
};

const goHome = () => {
  router.push('/order-menu');
};

onMounted(() => {
  if (orderId.value) fetchOrderDetail();
});
</script>

<style scoped>
.bg-light { --background: #fdfdfb; }

/* Header Branding Sage */
.header-detail {
  background: #ffffff;
  padding: 30px 25px;
  color: #4a6741;
  border-bottom: 1px solid #f1f5f9;
}
.header-content { max-width: 800px; margin: 0 auto; }

.back-link {
  display: flex;
  align-items: center;
  font-size: 0.85rem;
  margin-bottom: 12px;
  cursor: pointer;
  color: #8e8e8e;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.back-link ion-icon { margin-right: 4px; font-size: 1rem; }

.header-detail h1 { margin: 0; font-size: 1.6rem; font-weight: 800; color: #4a6741; }
.order-id { font-size: 0.9rem; color: #94a3b8; margin: 4px 0 0; font-weight: 600; }

.container-detail { 
  max-width: 800px; 
  margin: 0 auto; 
  padding: 20px; 
  display: flex; 
  flex-direction: column; 
  gap: 20px; 
}

/* Status Wait Card (Sage Accent) */
.status-wait-card {
  background: #f1f6fa;
  border-radius: 20px;
  padding: 25px;
  text-align: center;
  border: 1px solid #e2e8f0;
}
.icon-circle {
  background: #4a6741;
  width: 54px;
  height: 54px;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 15px;
  color: white;
  font-size: 1.6rem;
}
.status-wait-card h2 { color: #1e293b; font-size: 1.15rem; margin: 0; font-weight: 800; }
.status-wait-card p { color: #64748b; font-size: 0.85rem; margin: 8px 0 0; line-height: 1.4; }

/* QR Code Card Modern */
.barcode-card {
  background: white;
  border-radius: 24px;
  padding: 30px;
  text-align: center;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  border: 1px solid #f1f5f9;
}
.card-title-center { font-size: 1rem; margin: 0 0 20px; color: #1e293b; font-weight: 800; }
.qr-wrapper {
  width: 220px;
  height: 220px;
  margin: 0 auto 20px;
  padding: 15px;
  border: 2px solid #f1f5f9;
  border-radius: 24px;
  background: #fff;
}
.qr-wrapper img { width: 100%; height: 100%; object-fit: contain; }
.qr-hint { font-size: 0.8rem; color: #94a3b8; font-weight: 500; }

/* Info Cards Identik dengan Dashboard */
.info-card {
  background: white;
  border-radius: 24px;
  padding: 25px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
  border: 1px solid #f1f5f9;
}
.info-title { 
  font-size: 1rem; 
  margin: 0 0 18px; 
  color: #1e293b; 
  border-left: 4px solid #4a6741; 
  padding-left: 12px;
  font-weight: 800;
}

.info-row { display: flex; justify-content: space-between; align-items: center; }
.label { color: #64748b; font-size: 0.9rem; font-weight: 600; }
.value-badge { 
  background: #e8f0e6; 
  color: #4a6741; 
  font-weight: 800; 
  padding: 5px 14px; 
  border-radius: 10px;
  font-size: 0.9rem;
}

.divider { height: 1px; background: #f1f5f9; margin: 20px 0; border: none; }
.section-subtitle { font-size: 0.75rem; color: #94a3b8; margin-bottom: 15px; text-transform: uppercase; letter-spacing: 1px; font-weight: 800; }

.item-list { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.item-name-box { display: flex; align-items: center; gap: 8px; }
.item-name { color: #1e293b; font-weight: 700; font-size: 0.95rem; }
.item-qty { color: #4a6741; font-weight: 800; font-size: 0.85rem; background: #f0f7ef; padding: 2px 8px; border-radius: 6px; }
.item-price { font-weight: 700; color: #475569; font-size: 0.95rem; }

.total-row { display: flex; justify-content: space-between; align-items: center; }
.total-label { font-weight: 800; color: #64748b; font-size: 0.9rem; }
.total-value { font-size: 1.4rem; font-weight: 900; color: #4a6741; }

/* Modern Status Timeline */
.status-timeline { display: flex; flex-direction: column; gap: 20px; margin-top: 10px; }
.status-step { display: flex; align-items: flex-start; gap: 18px; position: relative; }
.status-step:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 14px;
  top: 35px;
  width: 2px;
  height: 25px;
  background: #f1f5f9;
}

.dot {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  z-index: 2;
  color: #cbd5e1;
}
.status-step.active .dot { 
  background: #4a6741; 
  color: white; 
  box-shadow: 0 4px 10px rgba(74, 103, 65, 0.2); 
}

.status-text { display: flex; flex-direction: column; }
.status-main { font-size: 0.95rem; font-weight: 700; color: #cbd5e1; }
.status-step.active .status-main { color: #1e293b; }
.status-sub { font-size: 0.8rem; color: #94a3b8; margin-top: 2px; }
</style>