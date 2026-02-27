<template>
  <ion-page>
    <div class="header-etam">
      <div class="header-main">
        <div class="header-text">
          <h1>Menu Dapur Etam</h1>
          <p class="table-badge">Meja {{ nomorMeja }}</p>
        </div>
        <div class="cart-icon-wrapper" @click="scrollToCart">
          <ion-icon :icon="cartOutline" class="cart-icon-top"></ion-icon>
          <span v-if="totalItem > 0" class="badge-count">{{ totalItem }}</span>
        </div>
      </div>
    </div>

    <div class="kategori-container">
      <div class="kategori-scroll">
        <button 
          v-for="kat in listKategori" :key="kat.id"
          @click="kategoriAktif = kat.id"
          :class="['pill-button', { active: kategoriAktif == kat.id }]"
        >
          {{ kat.nama_kategori }}
        </button>
      </div>
    </div>

    <ion-content class="bg-light">
      <div class="container-menu">
        
        <div class="menu-grid">
          <div v-for="item in menuFiltered" :key="item.id" class="menu-card">
            <div class="img-wrapper">
              <img :src="item.foto ? 'http://localhost/api/uploads/' + item.foto : 'https://via.placeholder.com/300x200?text=Menu+Etam'" />
            </div>
            
            <div class="menu-content">
              <h2 class="item-name">{{ item.nama_menu }}</h2>
              <p class="item-price">Rp {{ Number(item.harga).toLocaleString('id-ID') }}</p>
              
              <input 
                v-model="item.tempCatatan"
                type="text" 
                placeholder="Catatan (Level pedas, dll)"
                class="catatan-input"
              />

              <button @click="tambahKeKeranjang(item)" class="btn-add-cart">
                + Tambah
              </button>
            </div>
          </div>
        </div>

        <div v-if="keranjang.length > 0" id="cart-section" class="cart-section">
          <div class="cart-card">
            <h3 class="cart-header">Pesanan Anda</h3>
            
            <div v-for="(cartItem, index) in keranjang" :key="index" class="cart-row">
              <div class="cart-info">
                <div class="item-detail">
                  <span class="cart-item-name">{{ cartItem.nama_menu }}</span>
                  <span class="cart-item-note" v-if="cartItem.catatan">"{{ cartItem.catatan }}"</span>
                </div>
                <span class="cart-item-price">Rp {{ (cartItem.harga * cartItem.jumlah).toLocaleString('id-ID') }}</span>
              </div>
              
              <div class="cart-controls">
                <div class="qty-stepper">
                  <button @click="updateQty(index, -1)">-</button>
                  <span class="qty-num">{{ cartItem.jumlah }}</span>
                  <button @click="updateQty(index, 1)">+</button>
                </div>
                <ion-icon :icon="trashOutline" @click="hapusItem(index)" class="del-icon"></ion-icon>
              </div>
            </div>

            <div class="cart-total">
              <div class="total-text">
                <p class="label-total">Total Pembayaran</p>
                <p class="price-big">Rp {{ totalHarga.toLocaleString('id-ID') }}</p>
              </div>
              <button @click="konfirmasiPesanan" class="btn-confirm">Pesan Sekarang</button>
            </div>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonIcon, loadingController, toastController } from '@ionic/vue';
import { cartOutline, trashOutline } from 'ionicons/icons';
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const nomorMeja = localStorage.getItem('selected_meja_nomor') || '0';
const mejaId = localStorage.getItem('selected_meja_id');

const kategoriAktif = ref(0);
const listKategori = ref<any[]>([]);
const listMenu = ref<any[]>([]);
const keranjang = ref<any[]>([]);

const fetchInitialData = async () => {
  try {
    const [resKat, resMenu] = await Promise.all([
      axios.get('http://localhost/api/kategori.php'),
      axios.get('http://localhost/api/menu.php')
    ]);
    
    listKategori.value = [{ id: 0, nama_kategori: 'Semua Menu' }, ...resKat.data];
    
    listMenu.value = resMenu.data.map((m: any) => ({ 
      ...m, 
      tempCatatan: '', 
      kategori_id: parseInt(m.kategori_id),
      harga: parseInt(m.harga)
    }));
  } catch (err) { 
    console.error("Gagal mengambil data:", err); 
  }
};

const menuFiltered = computed(() => {
  if (kategoriAktif.value === 0) return listMenu.value;
  return listMenu.value.filter(m => m.kategori_id === kategoriAktif.value);
});

const totalHarga = computed(() => keranjang.value.reduce((acc, item) => acc + (item.harga * item.jumlah), 0));
const totalItem = computed(() => keranjang.value.reduce((acc, item) => acc + item.jumlah, 0));

const tambahKeKeranjang = (item: any) => {
  const indexExist = keranjang.value.findIndex(c => c.menu_id === item.id && c.catatan === item.tempCatatan);
  
  if (indexExist > -1) {
    keranjang.value[indexExist].jumlah += 1;
  } else {
    keranjang.value.push({
      menu_id: item.id,
      nama_menu: item.nama_menu,
      harga: item.harga,
      jumlah: 1,
      catatan: item.tempCatatan
    });
  }
  
  showToast(item.nama_menu + " masuk keranjang");
  item.tempCatatan = ''; 
};

const updateQty = (index: number, val: number) => {
  const newQty = keranjang.value[index].jumlah + val;
  if (newQty > 0) keranjang.value[index].jumlah = newQty;
};

const hapusItem = (index: number) => {
  keranjang.value.splice(index, 1);
};

const scrollToCart = () => {
  const el = document.getElementById('cart-section');
  if (el) el.scrollIntoView({ behavior: 'smooth' });
};

const showToast = async (msg: string) => {
  const toast = await toastController.create({
    message: msg, duration: 1000, position: 'top', color: 'dark', mode: 'ios'
  });
  await toast.present();
};

const konfirmasiPesanan = async () => {
  // 1. Cek apakah mejaId ada
  if (!mejaId || mejaId === 'null') {
    const toast = await toastController.create({
      message: "Sesi meja berakhir, silakan pilih meja kembali.",
      duration: 2000,
      color: 'warning',
      mode: 'ios'
    });
    await toast.present();
    return router.push('/select-table');
  }

  // 2. Tampilkan Loading
  const loading = await loadingController.create({ 
    message: 'Memproses Pesanan...',
    spinner: 'crescent',
    mode: 'ios'
  });
  await loading.present();

  try {
    const payload = { 
      meja_id: mejaId, 
      total_bayar: totalHarga.value, 
      items: keranjang.value 
    };

    // DEBUG: Cek apa yang dikirim ke server
    console.log("Mengirim payload:", payload);

    const res = await axios.post('http://localhost/api/transaksi.php', payload);
    
    // DEBUG: Cek apa jawaban dari server
    console.log("Respon server:", res.data);

    loading.dismiss();

    // Pastikan properti 'order_id' atau 'id' ada di respon API
    // Sesuaikan dengan nama field yang dikembalikan oleh transaksi.php kamu
    const idBaru = res.data.order_id || res.data.id;

    if (idBaru) {
      keranjang.value = []; // Kosongkan keranjang
      router.push(`/order-detail/${idBaru}`); // Pindah halaman
    } else {
      alert("Pesanan gagal: " + (res.data.message || "Server tidak memberikan ID pesanan"));
    }

  } catch (err: any) { 
    loading.dismiss();
    console.error("Error Koneksi:", err);
    alert("Gagal koneksi ke server. Pastikan Apache/MySQL menyala.");
  }
};

onMounted(fetchInitialData);
</script>

<style scoped>
.bg-light { --background: #fdfdfb; }

/* Header Gaya Sage Etam */
.header-etam { 
  background: white; 
  padding: 20px 25px; 
  border-bottom: 1px solid #f1f5f9;
}
.header-main { display: flex; justify-content: space-between; align-items: center; }
.header-text h1 { font-size: 1.4rem; font-weight: 800; margin: 0; color: #4a6741; }
.table-badge { 
  display: inline-block;
  background: #e8f0e6;
  color: #4a6741;
  font-size: 0.75rem;
  font-weight: 800;
  padding: 4px 12px;
  border-radius: 8px;
  margin-top: 5px;
}

.cart-icon-wrapper { position: relative; cursor: pointer; }
.cart-icon-top { font-size: 2rem; color: #4a6741; }
.badge-count { 
  position: absolute; top: -5px; right: -5px; 
  background: #ef4444; color: white; 
  font-size: 0.7rem; font-weight: 800; 
  padding: 2px 7px; border-radius: 50%; 
  border: 2px solid white;
}

/* Kategori */
.kategori-container { background: white; padding: 15px; position: sticky; top: 0; z-index: 10; border-bottom: 1px solid #f1f5f9; }
.kategori-scroll { display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; }
.kategori-scroll::-webkit-scrollbar { display: none; }
.pill-button { 
  padding: 10px 22px; border-radius: 14px; border: 1px solid #e2e8f0; 
  background: #f8fafc; color: #64748b; font-size: 0.85rem; 
  font-weight: 700; white-space: nowrap; transition: 0.3s; 
}
.pill-button.active { background: #4a6741; color: white; border-color: #4a6741; box-shadow: 0 4px 12px rgba(74, 103, 65, 0.2); }

/* Grid Menu */
.container-menu { max-width: 1200px; margin: 0 auto; padding: 20px; }
.menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 25px; }

.menu-card { 
  background: white; border-radius: 20px; overflow: hidden; 
  box-shadow: 0 4px 15px rgba(0,0,0,0.03); border: 1px solid #f1f5f9; 
  transition: transform 0.3s;
}
.img-wrapper { height: 200px; overflow: hidden; }
.img-wrapper img { width: 100%; height: 100%; object-fit: cover; transition: 0.5s; }
.menu-card:hover .img-wrapper img { transform: scale(1.05); }

.menu-content { padding: 20px; }
.item-name { font-size: 1.15rem; font-weight: 800; color: #1e293b; margin: 0; }
.item-price { color: #4a6741; font-weight: 800; margin: 6px 0 15px; font-size: 1.1rem; }
.catatan-input { 
  width: 100%; padding: 12px; border-radius: 12px; border: 1.5px solid #f1f5f9; 
  background: #f8fafc; font-size: 0.85rem; margin-bottom: 15px; outline: none; color: #333; 
}
.catatan-input:focus { border-color: #4a6741; background: white; }
.btn-add-cart { 
  width: 100%; background: #4a6741; color: white; border: none; 
  padding: 14px; border-radius: 14px; font-weight: 800; cursor: pointer; 
}

/* Keranjang */
.cart-section { margin-top: 50px; padding-bottom: 40px; }
.cart-card { background: white; border-radius: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.08); overflow: hidden; border: 1px solid #f1f5f9; }
.cart-header { padding: 20px; margin: 0; background: #f8fafc; border-bottom: 1px solid #f1f5f9; font-size: 1.1rem; font-weight: 800; color: #1e293b; text-align: center; }
.cart-row { padding: 20px; border-bottom: 1px dashed #e2e8f0; display: flex; justify-content: space-between; align-items: center; }
.cart-info { display: flex; flex: 1; justify-content: space-between; align-items: center; margin-right: 30px; }
.item-detail { display: flex; flex-direction: column; }
.cart-item-name { font-weight: 800; color: #1e293b; font-size: 1rem; }
.cart-item-note { font-size: 0.75rem; color: #94a3b8; font-style: italic; margin-top: 2px; }
.cart-item-price { color: #4a6741; font-weight: 800; font-size: 1rem; }

.cart-controls { display: flex; align-items: center; gap: 15px; }
.qty-stepper { display: flex; align-items: center; background: #f1f5f9; border-radius: 10px; padding: 4px; }
.qty-stepper button { width: 32px; height: 32px; border-radius: 8px; border: none; background: white; color: #1e293b; font-weight: bold; box-shadow: 0 2px 4px rgba(0,0,0,0.05); }
.qty-num { font-weight: 800; padding: 0 12px; color: #1e293b; }
.del-icon { color: #ef4444; font-size: 1.4rem; cursor: pointer; }

.cart-total { padding: 25px; background: #f0f4ef; display: flex; justify-content: space-between; align-items: center; }
.label-total { margin: 0; font-size: 0.9rem; color: #64748b; font-weight: 700; text-transform: uppercase; }
.price-big { font-size: 1.5rem; font-weight: 900; color: #4a6741; margin: 0; }
.btn-confirm { background: #4a6741; color: white; border: none; padding: 16px 30px; border-radius: 16px; font-weight: 800; cursor: pointer; box-shadow: 0 8px 20px rgba(74, 103, 65, 0.2); }

@media (max-width: 600px) {
  .menu-grid { grid-template-columns: 1fr; }
  .cart-total { flex-direction: column; gap: 20px; text-align: center; }
  .btn-confirm { width: 100%; }
}
</style>