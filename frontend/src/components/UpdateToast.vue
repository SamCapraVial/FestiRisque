<template>
  <Transition name="toast" appear>
    <div v-if="visible" class="update-toast" @click="hide">
      <div class="toast-content">
        <span class="update-icon">✨</span>
        <span class="update-text">Mise à jour effectuée</span>
        <span class="close-hint">×</span>
      </div>
    </div>
  </Transition>
</template>

<script>
export default {
  name: 'UpdateToast',
  data() {
    return {
      visible: false
    }
  },
  methods: {
    show() {
      this.visible = true;
      // Auto-hide après 4 secondes
      setTimeout(() => {
        this.hide();
      }, 4000);
    },
    hide() {
      this.visible = false;
    }
  }
}
</script>

<style scoped>
.update-toast {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 9999;
  background: linear-gradient(135deg, #4CAF50, #45a049);
  color: white;
  padding: 0;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(76, 175, 80, 0.3);
  cursor: pointer;
  user-select: none;
  max-width: 250px;
}

.toast-content {
  display: flex;
  align-items: center;
  padding: 12px 16px;
  gap: 8px;
}

.update-icon {
  font-size: 16px;
  animation: sparkle 2s ease-in-out infinite;
}

.update-text {
  font-size: 14px;
  font-weight: 500;
  flex: 1;
}

.close-hint {
  font-size: 18px;
  opacity: 0.7;
  margin-left: 4px;
}

@keyframes sparkle {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.2); opacity: 0.8; }
}

/* Transitions d'entrée/sortie */
.toast-enter-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-leave-active {
  transition: all 0.3s ease-in;
}

.toast-enter-from {
  transform: translateX(100%) translateY(-10px);
  opacity: 0;
}

.toast-leave-to {
  transform: translateX(100%) translateY(-10px);
  opacity: 0;
}

/* Responsive */
@media (max-width: 480px) {
  .update-toast {
    top: 10px;
    right: 10px;
    left: 10px;
    max-width: none;
  }
  
  .toast-content {
    padding: 10px 14px;
  }
  
  .update-text {
    font-size: 13px;
  }
}
</style> 