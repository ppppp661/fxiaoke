<template>
  <div
    class="media-viewer__wrapper is-show"
    :class="{
      [`mediaType-audio`]: true,
    }"
  >
    <div class="media-viewer__cover" @click="close"></div>
    <div class="media-viewer__container">
      <button class="close-btn" @click.stop="close">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 4L4 12" stroke="white" stroke-width="2" stroke-linecap="round" />
          <path d="M4 4L12 12" stroke="white" stroke-width="2" stroke-linecap="round" />
        </svg>
      </button>

      <div class="audio-fullscreen-player">
        <!-- 音频可视化区域 -->
        <div class="audio-visual">
          <div class="audio-icon">
            <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="rgba(255,255,255,0.1)"
                stroke="rgba(255,255,255,0.3)"
                stroke-width="2"
              />
              <path d="M45 35v50l35-25-35-25z" fill="white" v-if="!isPlaying" />
              <g v-else>
                <rect x="45" y="35" width="8" height="50" fill="white" />
                <rect x="67" y="35" width="8" height="50" fill="white" />
              </g>
            </svg>
          </div>

          <!-- 音频波形动画 -->
          <div class="audio-waves" v-if="isPlaying">
            <div class="wave" v-for="i in 5" :key="i" :style="{ animationDelay: i * 0.1 + 's' }"></div>
          </div>
        </div>

        <!-- 音频信息 -->
        <div class="audio-info">
          <h3 class="audio-title">{{ fileName || '音频文件' }}</h3>
          <p class="audio-duration">{{ formatTime(currentTime) }} / {{ formatTime(duration) }}</p>
        </div>

        <!-- 控制面板 -->
        <div class="audio-controls">
          <!-- 进度条 -->
          <div class="progress-section">
            <div class="progress-container" @click="setProgress" @mousedown="startDrag" ref="progressContainer">
              <div class="progress-bar">
                <div class="progress-fill" :style="{ width: progressPercent + '%' }"></div>
                <div class="progress-handle" :style="{ left: progressPercent + '%' }" @mousedown.stop="startDrag"></div>
              </div>
            </div>
          </div>

          <!-- 控制按钮 -->
          <div class="control-buttons">
            <button @click="seekBackward" class="control-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M11 18V6l-8.5 6 8.5 6zm.5-6l8.5 6V6l-8.5 6z" />
              </svg>
            </button>

            <button @click="togglePlay" class="play-btn-large" :disabled="!audioLoaded">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="white" v-if="!isPlaying">
                <path d="M8 5v22l18-11L8 5z" />
              </svg>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="white" v-else>
                <rect x="6" y="4" width="6" height="24" />
                <rect x="20" y="4" width="6" height="24" />
              </svg>
            </button>

            <button @click="seekForward" class="control-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M4 18l8.5-6L4 6v12zm9-12v12l8.5-6L13 6z" />
              </svg>
            </button>
          </div>

          <!-- 音量控制 -->
          <div class="volume-section">
            <button @click="toggleMute" class="volume-btn">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="white" v-if="!isMuted && volume > 0.5">
                <path d="M9 4L5 8H2v4h3l4 4V4z" />
                <path d="M15 8s1 1 1 4-1 4-1 4" />
                <path d="M17 6s2 2 2 6-2 6-2 6" />
              </svg>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="white" v-else-if="!isMuted && volume > 0">
                <path d="M9 4L5 8H2v4h3l4 4V4z" />
                <path d="M15 8s1 1 1 4-1 4-1 4" />
              </svg>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="white" v-else>
                <path d="M9 4L5 8H2v4h3l4 4V4z" />
                <line x1="17" y1="9" x2="21" y2="15" stroke="white" stroke-width="2" />
                <line x1="21" y1="9" x2="17" y2="15" stroke="white" stroke-width="2" />
              </svg>
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              v-model="volume"
              @input="setVolume"
              class="volume-slider"
              :style="{ '--volume-percent': volume * 100 + '%' }"
            />
          </div>
        </div>

        <!-- 隐藏的音频元素 -->
        <audio
          ref="audioPlayer"
          :src="url"
          @loadedmetadata="onLoadedMetadata"
          @timeupdate="onTimeUpdate"
          @ended="onEnded"
          @canplay="onCanPlay"
          @error="onError"
          preload="metadata"
        ></audio>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AudioFullScreen',
  props: {
    url: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      isPlaying: false,
      currentTime: 0,
      duration: 0,
      volume: 1,
      isMuted: false,
      audioLoaded: false,
      progressPercent: 0,
      oldDocumentTitle: '',
      isDragging: false,
    };
  },
  created() {
    this.oldDocumentTitle = document.title;
    document.title = '音频预览';
  },
  mounted() {
    // 添加键盘事件监听
    document.addEventListener('keydown', this.handleKeydown);
    // 添加鼠标事件监听
    document.addEventListener('mousemove', this.onDrag);
    document.addEventListener('mouseup', this.stopDrag);
  },
  beforeDestroy() {
    document.title = this.oldDocumentTitle;
    document.removeEventListener('keydown', this.handleKeydown);
    document.removeEventListener('mousemove', this.onDrag);
    document.removeEventListener('mouseup', this.stopDrag);
    this.destroyPlayer();
  },
  methods: {
    close() {
      this.destroyPlayer();
      this.$emit('cancel');
      this.$destroy();
      if (this.$el && this.$el.parentNode) {
        this.$el.parentNode.removeChild(this.$el);
      }
    },

    togglePlay() {
      if (!this.audioLoaded) return;
      const audio = this.$refs.audioPlayer;
      if (this.isPlaying) {
        audio.pause();
      } else {
        audio.play();
      }
      this.isPlaying = !this.isPlaying;
    },

    setProgress(event) {
      if (!this.audioLoaded || this.isDragging) return;
      this.updateProgress(event);
    },

    startDrag(event) {
      if (!this.audioLoaded) return;
      this.isDragging = true;
      this.updateProgress(event);
      event.preventDefault();
    },

    onDrag(event) {
      if (!this.isDragging || !this.audioLoaded) return;
      this.updateProgress(event);
    },

    stopDrag() {
      this.isDragging = false;
    },

    updateProgress(event) {
      const progressContainer = this.$refs.progressContainer;
      if (!progressContainer) return;

      const rect = progressContainer.getBoundingClientRect();
      let percent = (event.clientX - rect.left) / rect.width;

      // 限制在 0-1 范围内
      percent = Math.max(0, Math.min(1, percent));

      const newTime = percent * this.duration;
      this.$refs.audioPlayer.currentTime = newTime;

      // 立即更新进度显示
      this.currentTime = newTime;
      this.progressPercent = percent * 100;
    },

    seekForward() {
      if (!this.audioLoaded) return;
      const audio = this.$refs.audioPlayer;
      audio.currentTime = Math.min(audio.currentTime + 10, this.duration);
    },

    seekBackward() {
      if (!this.audioLoaded) return;
      const audio = this.$refs.audioPlayer;
      audio.currentTime = Math.max(audio.currentTime - 10, 0);
    },

    setVolume() {
      this.$refs.audioPlayer.volume = this.volume;
      this.isMuted = this.volume === 0;
    },

    toggleMute() {
      if (this.isMuted) {
        this.volume = 0.5;
        this.isMuted = false;
      } else {
        this.volume = 0;
        this.isMuted = true;
      }
      this.setVolume();
    },

    formatTime(seconds) {
      if (!seconds || isNaN(seconds)) return '0:00';
      const mins = Math.floor(seconds / 60);
      const secs = Math.floor(seconds % 60);
      return `${mins}:${secs.toString().padStart(2, '0')}`;
    },

    handleKeydown(event) {
      switch (event.code) {
        case 'Space':
          event.preventDefault();
          this.togglePlay();
          break;
        case 'ArrowLeft':
          event.preventDefault();
          this.seekBackward();
          break;
        case 'ArrowRight':
          event.preventDefault();
          this.seekForward();
          break;
        case 'Escape':
          this.close();
          break;
      }
    },

    onLoadedMetadata() {
      this.duration = this.$refs.audioPlayer.duration;
      this.audioLoaded = true;
    },

    onTimeUpdate() {
      // 只有在不拖拽时才更新进度
      if (!this.isDragging) {
        this.currentTime = this.$refs.audioPlayer.currentTime;
        this.progressPercent = (this.currentTime / this.duration) * 100;
      }
    },

    onEnded() {
      this.isPlaying = false;
      this.currentTime = 0;
      this.progressPercent = 0;
    },

    onCanPlay() {
      this.audioLoaded = true;
    },

    onError(error) {
      console.error('音频加载失败:', error);
      this.audioLoaded = false;
    },

    destroyPlayer() {
      const audio = this.$refs.audioPlayer;
      if (audio) {
        audio.pause();
        audio.src = '';
      }
    },
  },
};
</script>
<style lang="less" scoped>
.media-viewer__wrapper {
  position: fixed;
  z-index: 10000;
  opacity: 0;
  transition: all 0.5s ease-in-out;
  pointer-events: none;

  &,
  .media-viewer__cover {
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .media-viewer__cover {
    position: absolute;
    background-color: rgba(0, 0, 0, 0.9);
  }

  .media-viewer__container {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    transition: all 0.5s ease-in-out;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
  }

  &.is-show {
    pointer-events: all;
    opacity: 1;
    .media-viewer__container {
      transform: translate(-50%, -50%);
    }
  }
}

.close-btn {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10001;
  transition: all 0.3s;

  &:hover {
    background: rgba(0, 0, 0, 0.8);
    transform: rotate(90deg);
  }

  svg {
    pointer-events: none;
  }
}

.audio-fullscreen-player {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 600px;
  padding: 40px;
  color: white;

  .audio-visual {
    position: relative;
    margin-bottom: 40px;

    .audio-icon {
      display: flex;
      align-items: center;
      justify-content: center;
      margin-bottom: 20px;
    }

    .audio-waves {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      height: 40px;

      .wave {
        width: 4px;
        background: linear-gradient(to top, rgba(255, 128, 0, 1), rgba(255, 180, 0, 1));
        border-radius: 2px;
        animation: wave 1.5s ease-in-out infinite;

        &:nth-child(1) {
          height: 20px;
        }
        &:nth-child(2) {
          height: 30px;
        }
        &:nth-child(3) {
          height: 40px;
        }
        &:nth-child(4) {
          height: 25px;
        }
        &:nth-child(5) {
          height: 15px;
        }
      }
    }
  }

  .audio-info {
    text-align: center;
    margin-bottom: 40px;

    .audio-title {
      font-size: 24px;
      font-weight: 500;
      margin: 0 0 10px 0;
      color: white;
    }

    .audio-duration {
      font-size: 16px;
      color: rgba(255, 255, 255, 0.7);
      margin: 0;
    }
  }

  .audio-controls {
    width: 100%;
    max-width: 500px;

    .progress-section {
      margin-bottom: 30px;

      .progress-container {
        cursor: pointer;
        padding: 10px 0;

        .progress-bar {
          position: relative;
          height: 6px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 3px;

          .progress-fill {
            height: 100%;
            background: linear-gradient(to right, rgba(255, 128, 0, 1), rgba(255, 180, 0, 1));
            border-radius: 3px;
            transition: width 0.1s;
          }

          .progress-handle {
            position: absolute;
            top: -7px;
            width: 20px;
            height: 20px;
            background: rgba(255, 128, 0, 1);
            border: 2px solid white;
            border-radius: 50%;
            transform: translateX(-50%);
            cursor: grab;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
            transition: transform 0.1s ease;

            &:hover {
              transform: translateX(-50%) scale(1.1);
              box-shadow: 0 4px 12px rgba(255, 128, 0, 0.4);
            }

            &:active {
              cursor: grabbing;
              transform: translateX(-50%) scale(1.2);
              box-shadow: 0 6px 16px rgba(255, 128, 0, 0.6);
            }
          }
        }
      }
    }

    .control-buttons {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 20px;
      margin-bottom: 30px;

      .control-btn {
        width: 48px;
        height: 48px;
        border: none;
        border-radius: 50%;
        background: rgba(255, 128, 0, 0.2);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;

        &:hover {
          background: rgba(255, 128, 0, 0.4);
          transform: scale(1.1);
        }
      }

      .play-btn-large {
        width: 64px;
        height: 64px;
        border: none;
        border-radius: 50%;
        background: linear-gradient(135deg, rgba(255, 128, 0, 1), rgba(255, 180, 0, 1));
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s;
        box-shadow: 0 4px 16px rgba(255, 128, 0, 0.4);

        &:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 20px rgba(255, 128, 0, 0.6);
        }

        &:disabled {
          background: rgba(255, 255, 255, 0.3);
          cursor: not-allowed;
          box-shadow: none;

          &:hover {
            transform: none;
          }
        }
      }
    }

    .volume-section {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 15px;

      .volume-btn {
        border: none;
        background: none;
        cursor: pointer;
        padding: 8px;
        border-radius: 50%;
        transition: all 0.3s;

        &:hover {
          background: rgba(255, 128, 0, 0.2);
        }
      }

      .volume-slider {
        width: 100px;
        height: 4px;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
        -webkit-appearance: none;
        appearance: none;

        &::-webkit-slider-track {
          width: 100%;
          height: 4px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 2px;
        }

        &::-webkit-slider-runnable-track {
          width: 100%;
          height: 4px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 2px;
        }

        &::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          width: 16px;
          height: 16px;
          background: rgba(255, 128, 0, 1);
          border-radius: 50%;
          cursor: pointer;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          margin-top: -6px;
        }

        // 为了显示左侧填充效果，我们需要使用背景渐变
        background: linear-gradient(
          to right,
          rgba(255, 128, 0, 1) 0%,
          rgba(255, 128, 0, 1) var(--volume-percent, 100%),
          rgba(255, 255, 255, 0.2) var(--volume-percent, 100%),
          rgba(255, 255, 255, 0.2) 100%
        );

        &::-moz-range-track {
          width: 100%;
          height: 4px;
          background: rgba(255, 255, 255, 0.2);
          border-radius: 2px;
          border: none;
        }

        &::-moz-range-progress {
          height: 4px;
          background: rgba(255, 128, 0, 1);
          border-radius: 2px;
        }

        &::-moz-range-thumb {
          width: 16px;
          height: 16px;
          background: rgba(255, 128, 0, 1);
          border-radius: 50%;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          margin-top: 0;
        }
      }
    }
  }
}

@keyframes wave {
  0%,
  100% {
    transform: scaleY(0.5);
  }
  50% {
    transform: scaleY(1);
  }
}

// 响应式设计
@media (max-width: 768px) {
  .audio-fullscreen-player {
    padding: 20px;

    .audio-info .audio-title {
      font-size: 20px;
    }

    .audio-controls {
      .control-buttons {
        gap: 15px;

        .control-btn {
          width: 40px;
          height: 40px;
        }

        .play-btn-large {
          width: 56px;
          height: 56px;
        }
      }

      .volume-section .volume-slider {
        width: 80px;
      }
    }
  }
}
</style>
