<template>
  <ion-page>
    <ion-content class="bg-login ion-padding">
      <div class="login-wrapper">
        <div class="login-card">
          <div class="logo-area">
            <div class="icon-circle">
              <ion-icon :icon="personCircleOutline"></ion-icon>
            </div>
            <h1>Dapur Etam</h1>
            <p>Portal Pegawai & Admin</p>
          </div>

          <div class="form-container">
            <div class="input-group">
              <label>Username</label>
              <ion-item lines="none" class="custom-item">
                <ion-input 
                  v-model="form.username" 
                  placeholder="Masukkan username"
                  autocapitalize="off"
                  class="input-text-black"
                ></ion-input>
              </ion-item>
            </div>

            <div class="input-group">
              <label>Password</label>
              <ion-item lines="none" class="custom-item">
                <ion-input 
                  v-model="form.password" 
                  type="password" 
                  placeholder="Masukkan password"
                  class="input-text-black"
                ></ion-input>
              </ion-item>
            </div>

            <ion-button 
              expand="block" 
              class="btn-login" 
              @click="handleLogin" 
              :disabled="loading"
            >
              <span v-if="!loading">Masuk Sekarang</span>
              <ion-spinner v-else name="crescent"></ion-spinner>
            </ion-button>
          </div>
          
          <div class="login-footer">
            <p>© 2026 Dapur Etam System</p>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonInput, IonItem, IonButton, IonIcon, IonSpinner } from '@ionic/vue';
import { personCircleOutline } from 'ionicons/icons';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import axios from 'axios';

const router = useRouter();
const loading = ref(false);
const form = ref({ username: '', password: '' });

const handleLogin = async () => {
  if (!form.value.username || !form.value.password) {
    alert("Username dan Password tidak boleh kosong!");
    return;
  }

  loading.value = true;
  try {
    const res = await axios.post('http://localhost/api/login.php', form.value);
    
    if (res.data.status === 'success') {
      const user = res.data.user;
      localStorage.setItem('user_auth', JSON.stringify(user));
      
      // Navigasi berdasarkan role
      if (user.role === 'Admin') {
        await router.push('/admin-dashboard');
      } else if (user.role === 'Kasir') {
        await router.push('/kasir-dashboard');
      } else if (user.role === 'Dapur') {
        await router.push('/dapur-dashboard');
      } else {
        alert("Role tidak dikenali: " + user.role);
      }
    } else {
      alert(res.data.message);
    }
  } catch (err) {
    console.error("Login Error:", err);
    alert("Gagal terhubung ke server.");
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* Background disamakan dengan Dashboard */
.bg-login { 
  --background: #fdfdfb; 
}

.login-wrapper { 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  height: 100%; 
}

.login-card { 
  background: white; 
  width: 100%; 
  max-width: 400px; 
  padding: 45px 30px; 
  border-radius: 24px; 
  box-shadow: 0 10px 40px rgba(0,0,0,0.04); 
  border: 1px solid #f0f0f0;
}

.logo-area { 
  text-align: center; 
  margin-bottom: 35px; 
}

.icon-circle { 
  background: #e8f0e6; /* Sage muda */
  color: #4a6741; /* Hijau Sage */
  width: 80px; 
  height: 80px; 
  border-radius: 22px; /* Model box melengkung seperti icon app modern */
  display: flex; 
  align-items: center; 
  justify-content: center; 
  margin: 0 auto 15px; 
  font-size: 50px; 
}

.logo-area h1 { 
  font-size: 1.8rem; 
  font-weight: 800; 
  margin: 0; 
  color: #4a6741; /* Warna identitas Dapur Etam */
}

.logo-area p { 
  font-size: 0.9rem; 
  color: #8e8e8e; 
  margin-top: 5px; 
}

.input-group { 
  margin-bottom: 20px; 
}

.input-group label { 
  display: block; 
  margin-bottom: 8px; 
  font-weight: 700; 
  color: #334155; 
  font-size: 0.85rem; 
  padding-left: 4px;
}

.custom-item { 
  border: 1.5px solid #f1f5f9; 
  border-radius: 16px; 
  --padding-start: 15px; 
  --background: #f8fafc;
  --color: #000000;
  transition: all 0.3s ease;
}

/* Warna tulisan hitam pekat saat mengetik */
.input-text-black {
  --color: #000000 !important;
  color: #000000 !important;
  --placeholder-color: #94a3b8;
  font-weight: 600;
}

.custom-item:focus-within {
  border-color: #4a6741;
  --background: #ffffff;
  box-shadow: 0 4px 12px rgba(74, 103, 65, 0.08);
}

.btn-login { 
  --background: #4a6741; /* Hijau Sage */
  --border-radius: 16px; 
  margin-top: 30px; 
  height: 56px; 
  font-weight: 800; 
  --box-shadow: 0 8px 15px rgba(74, 103, 65, 0.2);
  text-transform: none;
}

.login-footer {
  text-align: center;
  margin-top: 30px;
  color: #cbd5e1;
  font-size: 0.75rem;
  font-weight: 500;
}
</style>