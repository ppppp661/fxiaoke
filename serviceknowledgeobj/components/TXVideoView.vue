<template>
  <!-- 外层容器：普通流布局，自定义宽高 -->
  <div class="tencent-player">
    <div class="player-container">
      <video
        id="player-container-id"
        width="100%"
        height="100%"
        preload="auto"
        playsinline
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
      default: "",
    },

  },
  data () {
    return {
      showPanel: true,
      player: null,
      timer: null,
      oldDocumentTitle: '',
    };
  },
  watch: {},
  created () {
    this.oldDocumentTitle = document.title;
    document.title = $t('mfg-ai.file-preview.video-preview');
    console.log("url",this.url)
  },
  mounted () {
    this.$nextTick(() => {
      this.loadCDN();
    });
  },
  beforeDestroy () {
    this.destroyPlayer();
    document.title = this.oldDocumentTitle;
  },
  methods: {
        loadCSS(path){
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
        loadJS(url, cb){
            let script = document.createElement('script');
            script.type = "text/javascript"
            script.onload = function () {
                !!cb && cb();
            };
            script.onerror = function (error) {
                console.log(error)
            }
            script.src = url;
            script.async = true;

            let head = document.getElementsByTagName('head')[0];
            head.appendChild(script);
    },
    close() {
    this.$emit('cancel'); 
  },
    initTCPlayer () {
      
      const me = this;
      let options = {
        type: "application/x-mpegURL",
        controlBar: {
          playToggle: true,
          progressControl: true,
          currentTimeDisplay: true,
          fullscreenToggle: true,
        },
      };
      this.loadJS('https://web.sdk.qcloud.com/player/tcplayer/release/v4.9.1/tcplayer.v4.9.1.min.js', () => {
        me.player = new TCPlayer('player-container-id', options);        
        me.player.on('error', function (error) {
          // console.log('-------------------------------------------------');
          // console.log(error);
        });
        me.player.src(decodeURIComponent(me.url));
      });
    },
    loadCDN () {
      const me = this;
      this.loadCSS('https://web.sdk.qcloud.com/player/tcplayer/release/v4.9.1/tcplayer.min.css');
      this.loadJS('https://web.sdk.qcloud.com/player/tcplayer/release/v4.9.1/libs/hls.min.1.1.7.js', () => {
        me.initTCPlayer();
      });
    },

    play () {
      this.player.play();
    },
    pause () {
      this.player.pause();
    },
    stop () {
      this.player.stop();
    },
    destroyPlayer () {
      this.player && this.player.dispose();
      this.player = null;
    },
  },
};
</script>

<style lang="less" scoped>

.tencent-player {
  width: 100%;
  height: 100%;
  margin: 0 auto;
  background: rgba(0, 0, 0, 0.8);

  

  .player-container {
    width: 100%;
    height: 100%;
    .tcplayer {
      width: 100%;
      height: 100%;
    }
  }

  
}

</style>