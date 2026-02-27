<template>
  <ion-app>
    <ion-menu v-if="showMenu" content-id="main-content" type="overlay">
      <ion-header class="ion-no-border">
        <ion-toolbar color="danger">
          <ion-title>Gacoan Resto</ion-title>
        </ion-toolbar>
      </ion-header>

      <ion-content color="light">
        <div class="user-profile ion-padding">
          <div class="avatar-circle">{{ namaUser.charAt(0) }}</div>
          <h3>{{ namaUser }}</h3>
          <p class="role-badge">{{ userRole }}</p>
        </div>

        <ion-list lines="none" class="menu-list">
          <ion-item button @click="navigate('/kasir-dashboard')" class="menu-item">
            <ion-icon slot="start" :icon="homeOutline"></ion-icon>
            <ion-label>Dashboard Kasir</ion-label>
          </ion-item>

          <div v-if="userRole === 'Admin'">
            <ion-item button @click="navigate('/menu')" class="menu-item">
              <ion-icon slot="start" :icon="fastFoodOutline"></ion-icon>
              <ion-label>Kelola Menu</ion-label>
            </ion-item>

            <ion-item button @click="navigate('/kategori')" class="menu-item">
              <ion-icon slot="start" :icon="listOutline"></ion-icon>
              <ion-label>Kelola Kategori</ion-label>
            </ion-item>
          </div>

          <div class="divider"></div>

          <ion-item button @click="logout" class="menu-item logout-item">
            <ion-icon slot="start" :icon="logOutOutline" color="danger"></ion-icon>
            <ion-label color="danger">Logout</ion-label>
          </ion-item>
        </ion-list>
      </ion-content>
    </ion-menu>

    <ion-router-outlet id="main-content" />
  </ion-app>
</template>

<script setup lang="ts">
import { 
  IonApp, IonRouterOutlet, IonMenu, IonHeader, IonToolbar, IonTitle, 
  IonContent, IonList, IonItem, IonIcon, IonLabel, menuController, alertController 
} from '@ionic/vue';
import { homeOutline, fastFoodOutline, listOutline, logOutOutline } from 'ionicons/icons';
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();
const route = useRoute();
const namaUser = ref('User');
const userRole = ref('');
const showMenu = ref(false);

const updateUserInfo = () => {
  const userData = localStorage.getItem('user');
  
  // Logic Sembunyikan Menu: Kalau di halaman login, showMenu = false
  if (route.path === '/login' || route.path === '/' || !userData) {
    showMenu.value = false;
  } else {
    showMenu.value = true;
    const user = JSON.parse(userData);
    namaUser.value = user.username || 'Staff';
    userRole.value = user.role || 'User';
  }
};

onMounted(updateUserInfo);
// Pantau setiap perubahan URL
watch(() => route.path, updateUserInfo);

const navigate = async (path: string) => {
  await menuController.close();
  router.push(path);
};

const logout = async () => {
  await menuController.close();
  const alert = await alertController.create({
    header: 'Logout',
    subHeader: 'Konfirmasi',
    message: 'Apakah anda yakin ingin keluar dari aplikasi?',
    buttons: [
      { text: 'Batal', role: 'cancel' },
      {
        text: 'Ya, Keluar',
        handler: () => {
          localStorage.clear();
          showMenu.value = false;
          router.replace('/login');
        }
      }
    ]
  });
  await alert.present();
};
</script>

<style scoped>
.user-profile { background: #ffffff; border-bottom: 1px solid #f0f0f0; text-align: center; padding: 40px 10px; }
.avatar-circle {
  width: 60px; height: 60px; background: #f44336; color: white;
  border-radius: 50%; display: flex; align-items: center; justify-content: center;
  margin: 0 auto 10px; font-size: 24px; font-weight: bold;
}
.user-profile h3 { margin: 0; font-weight: 800; color: #1a1a1a; font-size: 1.1rem; }
.role-badge { 
  display: inline-block; background: #fff5f5; color: #f44336; 
  padding: 2px 12px; border-radius: 12px; font-size: 12px; font-weight: bold; margin-top: 5px;
}
.menu-list { background: transparent; padding: 10px; }
.menu-item { --background: transparent; margin-bottom: 8px; --border-radius: 12px; font-weight: 500; }
.divider { height: 1px; background: #f0f0f0; margin: 20px 15px; }
.logout-item { margin-top: 20px; }
</style>