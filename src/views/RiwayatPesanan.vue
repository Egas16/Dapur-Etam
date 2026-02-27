<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar class="toolbar-etam">
        <ion-buttons slot="start">
          <ion-back-button default-href="/admin-dashboard" class="back-btn-etam"></ion-back-button>
        </ion-buttons>
        <ion-title class="header-title">Arsip Pesanan Etam</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding bg-light">
      <div class="stats-grid">
        <div class="stat-card main-stat">
          <div class="stat-icon"><ion-icon :icon="trendingUpOutline"></ion-icon></div>
          <div class="stat-info">
            <p>Total Pendapatan</p>
            <h3>Rp {{ formatPrice(stats.total_pendapatan) }}</h3>
          </div>
        </div>
        <div class="stat-mini-grid">
          <div class="mini-card">
            <span class="m-label">Total Order</span>
            <span class="m-value">{{ stats.total_pesanan }}</span>
          </div>
          <div class="mini-card">
            <span class="m-label">Selesai</span>
            <span class="m-value success">{{ stats.selesai }}</span>
          </div>
          <div class="mini-card">
            <span class="m-label">Proses</span>
            <span class="m-value process">{{ stats.proses }}</span>
          </div>
        </div>
      </div>

      <div class="filter-container">
        <div class="filter-scroll">
          <button v-for="s in statusList" :key="s" 
                  :class="['filter-btn', { active: currentFilter === s }]"
                  @click="currentFilter = s">
            {{ s }} <span class="count">{{ countByStatus(s) }}</span>
          </button>
        </div>
      </div>

      <div class="table-card">
        <div class="table-responsive">
          <table class="etam-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Meja</th>
                <th>Waktu</th>
                <th>Total</th>
                <th>Status</th>
                <th class="ion-text-center">Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="filteredData.length === 0">
                <td colspan="6" class="empty-state">Belum ada riwayat untuk filter ini</td>
              </tr>
              <tr v-for="item in filteredData" :key="item.id">
                <td class="font-bold">#{{ item.id }}</td>
                <td><span class="meja-pill">{{ item.nomor_meja || '-' }}</span></td>
                <td class="time-text">{{ item.tanggal_transaksi }}</td>
                <td class="font-bold price-col">Rp {{ formatPrice(item.total_bayar) }}</td>
                <td>
                  <span :class="['status-badge', item.status.toLowerCase()]">
                    {{ item.status }}
                  </span>
                </td>
                <td class="ion-text-center">
                  <button class="view-btn" @click="openModal(item)">
                    <ion-icon :icon="eyeOutline"></ion-icon>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <ion-modal :is-open="isModalOpen" @didDismiss="isModalOpen = false" class="modal-etam">
        <div class="modal-wrapper">
          <div class="modal-header">
            <div class="header-top">
              <h2>Detail Transaksi</h2>
              <button class="close-modal" @click="isModalOpen = false">×</button>
            </div>
            <p class="order-ref">Invoice ID: #ETAM-{{ selectedOrder?.id }}</p>
          </div>

          <div class="modal-body">
            <div class="receipt-info">
              <div class="info-item">
                <label>Nomor Meja</label>
                <span>Meja {{ selectedOrder?.nomor_meja || '-' }}</span>
              </div>
              <div class="info-item">
                <label>Waktu Transaksi</label>
                <span>{{ selectedOrder?.tanggal_transaksi }}</span>
              </div>
              <div class="info-item">
                <label>Status Pembayaran</label>
                <span :class="['status-badge', selectedOrder?.status.toLowerCase()]">{{ selectedOrder?.status }}</span>
              </div>
            </div>

            <div class="order-items">
              <label class="section-label">Rincian Pesanan</label>
              <div v-if="detailItems.length === 0" class="loader">
                <ion-spinner name="crescent"></ion-spinner>
              </div>
              <div v-for="item in detailItems" :key="item.id" class="item-row">
                <div class="item-name">
                  <p>{{ item.nama_menu }}</p>
                  <small>{{ item.jumlah }}x @ Rp {{ formatPrice(item.harga) }}</small>
                </div>
                <span class="item-subtotal">Rp {{ formatPrice(item.subtotal) }}</span>
              </div>
            </div>

            <div class="summary-section">
              <div class="summary-row total">
                <span>Total Bayar</span>
                <span>Rp {{ formatPrice(selectedOrder?.total_bayar) }}</span>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-print" @click="isModalOpen = false">Selesai</button>
          </div>
        </div>
      </ion-modal>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { trendingUpOutline, eyeOutline } from 'ionicons/icons';
import { 
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, 
  IonButton, IonIcon, IonButtons, IonBackButton, IonModal, IonSpinner 
} from '@ionic/vue';
import axios from 'axios';

const stats = ref({ total_pendapatan: 0, total_pesanan: 0, selesai: 0, proses: 0 });
const listPesanan = ref<any[]>([]);
const currentFilter = ref('Semua');
const statusList = ['Semua', 'Pending', 'Paid', 'Cancel'];

const isModalOpen = ref(false);
const selectedOrder = ref<any>(null);
const detailItems = ref<any[]>([]);

const fetchData = async () => {
  try {
    const res = await axios.get('http://localhost/api/get_riwayat.php');
    if (res.data) {
      stats.value = res.data.stats;
      listPesanan.value = res.data.data;
    }
  } catch (err) { console.error(err); }
};

const openModal = async (order: any) => {
  selectedOrder.value = order;
  isModalOpen.value = true;
  detailItems.value = [];
  try {
    const res = await axios.get(`http://localhost/api/get_detail_pesanan.php?id=${order.id}`);
    detailItems.value = res.data;
  } catch (err) { console.error(err); }
};

const filteredData = computed(() => {
  if (currentFilter.value === 'Semua') return listPesanan.value;
  return listPesanan.value.filter(item => item.status.toLowerCase() === currentFilter.value.toLowerCase());
});

const countByStatus = (status: string) => {
  if (status === 'Semua') return listPesanan.value.length;
  return listPesanan.value.filter(item => item.status.toLowerCase() === status.toLowerCase()).length;
};

const formatPrice = (val: any) => new Intl.NumberFormat('id-ID').format(val || 0);

onMounted(fetchData);
</script>

<style scoped>
.bg-light { --background: #fdfdfb; }

/* Toolbar Etam */
.toolbar-etam { --background: #ffffff; color: #4a6741; border-bottom: 1px solid #f1f5f9; }
.header-title { font-weight: 800; font-size: 1.1rem; }
.back-btn-etam { --color: #4a6741; }

/* Stats Grid */
.stats-grid { display: flex; flex-direction: column; gap: 15px; margin-bottom: 25px; }
.stat-card.main-stat {
  background: #4a6741; padding: 20px; border-radius: 20px;
  display: flex; align-items: center; gap: 20px; color: white;
  box-shadow: 0 10px 20px rgba(74, 103, 65, 0.2);
}
.stat-icon { width: 50px; height: 50px; background: rgba(255,255,255,0.2); border-radius: 15px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
.stat-info p { margin: 0; font-size: 0.8rem; opacity: 0.9; }
.stat-info h3 { margin: 5px 0 0; font-size: 1.5rem; font-weight: 800; }

.stat-mini-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.mini-card { background: white; padding: 12px; border-radius: 16px; display: flex; flex-direction: column; border: 1px solid #f1f5f9; }
.mini-card .m-label { font-size: 0.7rem; color: #94a3b8; font-weight: 700; text-transform: uppercase; }
.mini-card .m-value { font-size: 1.2rem; font-weight: 800; color: #1e293b; margin-top: 4px; }
.m-value.success { color: #4a6741; }
.m-value.process { color: #0369a1; }

/* Filter Container */
.filter-container { margin-bottom: 20px; }
.filter-scroll { display: flex; gap: 10px; overflow-x: auto; padding-bottom: 5px; }
.filter-btn {
  padding: 10px 18px; border-radius: 14px; border: 1px solid #f1f5f9;
  background: white; color: #64748b; font-weight: 700; font-size: 0.85rem;
  display: flex; align-items: center; gap: 8px; white-space: nowrap; cursor: pointer; transition: 0.2s;
}
.filter-btn.active { background: #4a6741; color: white; border-color: #4a6741; box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2); }
.filter-btn .count { background: rgba(0,0,0,0.05); padding: 2px 8px; border-radius: 6px; font-size: 0.7rem; }
.filter-btn.active .count { background: rgba(255,255,255,0.2); }

/* Table Styling */
.table-card { background: white; border-radius: 20px; overflow: hidden; border: 1px solid #f1f5f9; box-shadow: 0 4px 15px rgba(0,0,0,0.02); }
.etam-table { width: 100%; border-collapse: collapse; }
.etam-table th { background: #f8fafc; padding: 15px; text-align: left; font-size: 0.75rem; color: #64748b; font-weight: 700; text-transform: uppercase; }
.etam-table td { padding: 15px; border-bottom: 1px solid #f8fafc; font-size: 0.85rem; color: #1e293b; }
.meja-pill { background: #f1f5f9; padding: 4px 8px; border-radius: 6px; font-weight: 800; color: #475569; }
.time-text { color: #94a3b8; font-size: 0.75rem; }
.price-col { color: #4a6741; }

/* Badges */
.status-badge { padding: 5px 10px; border-radius: 8px; font-size: 0.65rem; font-weight: 800; text-transform: uppercase; }
.status-badge.paid { background: #e8f0e6; color: #4a6741; }
.status-badge.pending { background: #fff7ed; color: #c2410c; }
.status-badge.cancel { background: #fef2f2; color: #b91c1c; }

.view-btn { background: #f1f5f9; border: none; width: 32px; height: 32px; border-radius: 8px; color: #64748b; display: flex; align-items: center; justify-content: center; cursor: pointer; }

/* Modal Struk Etam */
.modal-etam { --height: auto; --width: 92%; --max-width: 440px; --border-radius: 28px; }
.modal-wrapper { background: white; padding: 30px; }
.header-top { display: flex; justify-content: space-between; align-items: center; }
.close-modal { background: none; border: none; font-size: 1.5rem; color: #cbd5e1; }
.order-ref { font-size: 0.8rem; color: #94a3b8; margin: 5px 0 20px; }

.receipt-info { display: flex; flex-direction: column; gap: 12px; margin-bottom: 25px; padding: 15px; background: #f8fafc; border-radius: 16px; }
.info-item { display: flex; justify-content: space-between; align-items: center; }
.info-item label { font-size: 0.8rem; color: #64748b; font-weight: 600; }
.info-item span { font-size: 0.85rem; font-weight: 700; color: #1e293b; }

.order-items { border-top: 2px dashed #e2e8f0; padding-top: 20px; margin-bottom: 25px; }
.section-label { font-size: 0.75rem; font-weight: 800; text-transform: uppercase; color: #94a3b8; display: block; margin-bottom: 15px; }
.item-row { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; }
.item-name p { margin: 0; font-size: 0.9rem; font-weight: 700; color: #1e293b; }
.item-name small { color: #94a3b8; }
.item-subtotal { font-weight: 700; color: #1e293b; }

.summary-section { border-top: 1px solid #f1f5f9; padding-top: 15px; }
.summary-row.total { display: flex; justify-content: space-between; align-items: center; }
.summary-row.total span:first-child { font-weight: 700; color: #64748b; }
.summary-row.total span:last-child { font-size: 1.4rem; font-weight: 800; color: #4a6741; }

.btn-print { width: 100%; padding: 16px; border-radius: 16px; border: none; background: #1e293b; color: white; font-weight: 700; margin-top: 20px; }
.empty-state { text-align: center; padding: 40px; color: #cbd5e1; font-style: italic; }
</style>