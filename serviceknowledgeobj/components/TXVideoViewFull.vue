<template>
  <div
    class="media-viewer__wrapper is-show"
    :class="{
      [`mediaType-${mediaType}`]: true,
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
      <video
        id="player-container-id-fu"
        oncontextmenu="return false;"
        preload="auto"
        playsinline
        :webkit-playsinline="true"
        :x-webkit-airplay="true"
        width="100%"
        height="100%"
      ></video>
    </div>
  </div>
</template>

<script>
export default {
  template: '__template__',
  name: 'TencentCmptmedia',
  props: {
    url: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      showPanel: true,
      player: null,
      timer: null,
      oldDocumentTitle: '',
    };
  },
  watch: {},
  created() {
    this.oldDocumentTitle = document.title;
    document.title = $t('mfg-ai.file-preview.video-preview');
    console.log('url', this.url);
  },
  mounted() {
    this.$nextTick(() => {
      this.loadCDN();
    });
  },
  beforeDestroy() {
    this.destroyPlayer();
    document.title = this.oldDocumentTitle;
  },
  methods: {
    loadCSS(path) {
      if (!path || path.length === 0) {
        throw new Error('argument "path" is required !');
      }
      var head = document.getElementsByTagName('head')[0];
      var link = document.createElement('link');
      link.href = path;
      link.rel = 'stylesheet';
      link.type = 'text/css';
      head.appendChild(link);
    },
    loadJS(url, cb) {
      let script = document.createElement('script');
      script.type = 'text/javascript';
      script.onload = function () {
        !!cb && cb();
      };
      script.onerror = function (error) {
        console.log(error);
      };
      script.src = url;
      script.async = true;

      let head = document.getElementsByTagName('head')[0];
      head.appendChild(script);
    },
    close() {
      this.destroyPlayer();
      this.$emit('cancel');
      // 强制触发组件销毁（如果是动态加载的组件）
      this.$destroy();
      if (this.$el && this.$el.parentNode) {
        this.$el.parentNode.removeChild(this.$el);
      }
    },
    initTCPlayer() {
      const me = this;
      let options = {
        type: 'application/x-mpegURL',
        controlBar: {
          playToggle: true,
          progressControl: true,
          currentTimeDisplay: true,
          fullscreenToggle: true,
        },
      };
      this.loadJS('https://web.sdk.qcloud.com/player/tcplayer/release/v4.9.1/tcplayer.v4.9.1.min.js', () => {
        me.player = new TCPlayer('player-container-id-fu', options);
        me.player.on('error', function (error) {
          console.log('-------------------------------------------------');
          console.log(error);
        });
        me.player.src(decodeURIComponent(me.url));
      });
    },
    loadCDN() {
      const me = this;
      this.loadCSS('https://web.sdk.qcloud.com/player/tcplayer/release/v4.9.1/tcplayer.min.css');
      this.loadJS('https://web.sdk.qcloud.com/player/tcplayer/release/v4.9.1/libs/hls.min.1.1.7.js', () => {
        me.initTCPlayer();
      });
    },

    play() {
      this.player.play();
    },
    pause() {
      this.player.pause();
    },
    stop() {
      this.player.stop();
    },
    destroyPlayer() {
      this.player && this.player.dispose();
      this.player = null;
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

  .media-viewer__close {
    color: #fff;
    position: absolute;
    top: 10px;
    right: 10px;
    height: 20px;
    width: 20px;
    text-align: center;
    line-height: 20px;
    font-size: 12px;
    text-decoration: none;
    z-index: 1000;
    border-radius: 20px;
    background-color: rgba(0, 0, 0, 1);
    transition: all 0.5s ease-in-out;
    &:hover {
      background-color: rgba(0, 0, 0, 0.8);
      transform: rotate(180deg);
    }
    &::before {
      color: #fff;
    }
  }
  &,
  .media-viewer__cover {
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
  .media-viewer__cover {
    position: absolute;
    background-color: rgba(0, 0, 0, 0.8);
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
    .tcplayer {
      width: 100%;
      height: 100%;
    }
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
  z-index: 10001; // 确保在视频上方
  transition: all 0.3s;

  &:hover {
    background: rgba(0, 0, 0, 0.8);
    transform: rotate(90deg);
  }

  svg {
    pointer-events: none;
  }
}
</style>
