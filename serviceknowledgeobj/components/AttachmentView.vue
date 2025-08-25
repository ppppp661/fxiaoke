<template>
  <div class="attachment-view">
    <div class="view">
      <div v-if="fileType === 1" class="no-img-view" ref="iframeContainer">
        <iframe
          :src="previewUrl"
          iframeborder="0"
          width="100%"
          height="100%"
          style="overflow: auto; margin: 0; border: none"
          class="preview-iframe"
          ref="previewIframe"
        ></iframe>
      </div>
      <div v-else-if="fileType === 2" class="img-view">
        <img :src="signedUrl" alt="" />
      </div>
      <div v-else-if="fileType === 3" class="txvideo-view">
        <TencentCmptmedia :url="path" :showWay="1"></TencentCmptmedia>
      </div>
      <div v-else-if="fileType === 4" class="mp3-view">
        <audio controls>
          <source :src="signedUrl" type="audio/mpeg" />
          Your browser does not support the audio element.
        </audio>
      </div>
    </div>
  </div>
</template>

<script>
import { VIDEO_TYPE, DOC_TYPE, IMAGE_TYPE, AUDIO_TYPE, ALL_TYPE } from '../constants';
import TencentCmptmedia from './TXVideoView.vue';
export default {
  name: 'AttachmentView',
  props: {
    path: {
      type: String,
      default: '',
    },
    ext: {
      type: String,
      default: '',
    },
    fileName: {
      type: String,
      default: '',
    },
    signedUrl: {
      type: String,
      default: '',
    },
    oldPreviewPath: {
      type: String,
      default: '',
    },
    sourceOrigin: {
      type: String,
      default: '',
    },
  },
  components: {
    TencentCmptmedia,
  },
  data() {
    return {
      fileType: 1,
      filePath: '',
      previewUrl: '',
      resizeObserver: null,
      changeSize: 0, //页面纵向偏移量（用于隐藏head）
    };
  },

  methods: {
    //先根据文件类型赋fileType
    getType(ext) {
      const isTXVdieo = path => /\.m3u8$/i.test(path);
      //文档类型
      if (IMAGE_TYPE.includes(ext)) {
        this.fileType = 2;
      } else if (isTXVdieo(this.path)) {
        this.fileType = 3;
      } else if (AUDIO_TYPE.includes(ext)) {
        this.fileType = 4;
      } else {
        this.fileType = 1;
      }
    },

    ensurePathExtension(path, ext) {
      if (!path || !ext) return path; // 如果 path 或 ext 为空，直接返回原 path
      const lastDotIndex = path.lastIndexOf('.');
      if (lastDotIndex <= 0) {
        return `${path}.${ext}`;
      }
      return path;
    },

    async init() {
      //确保path有后缀名如xxxxxxxx.png格式，没有的用ext补全
      this.path = this.ensurePathExtension(this.path, this.ext);
      let shareToken = '';
      if (this.oldPreviewPath.includes('shareToken=')) {
        shareToken = this.oldPreviewPath.split('shareToken=')[1].split('&')[0].split('#')[0];
      }
      //有shareToken用shareToken拼接，没有的用path拼接
      this.previewUrl =
        shareToken !== ''
          ? `${location.origin}/dps/preview/bysharetoken?shareToken=${shareToken}`
          : `${location.origin}/dps/preview/bypath?path=${this.path}&showHeader=1`;
      this.getType(this.ext);

      //初步判断是图片资源的，要先发送请求看图片资源存不存在
      // if (this.fileType === 2) {
      //   await this.getAttachmentURL(this.path);
      // }
      //iframe
      if (this.fileType === 1) {
        this.$nextTick(() => {
          this.setupIframeScaling();
        });
      }
    },
    //设置监听器
    setupIframeScaling() {
      const iframe = this.$refs.previewIframe;
      const container = this.$refs.iframeContainer;
      // 清理旧的 ResizeObserver
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
      }
      // 初始化 ResizeObserver
      this.resizeObserver = new ResizeObserver(entries => {
        const { width } = entries[0].contentRect;
        if (width > 0) {
          console.log('had listen', width);
          this.scaleIframeContent(iframe, width);
        }
      });
      this.resizeObserver.observe(container);

      // 初始加载后触发一次缩放
      iframe.onload = () => {
        setTimeout(() => {
          this.scaleIframeContent(iframe, container.offsetWidth);
        }, 500);
      };
    },
    //缩放+重定位
    scaleIframeContent(iframe, targetWidth) {
      let retryCount = 0;
      const retryLimit = 3;
      const attemptScale = () => {
        if (retryCount >= retryLimit) return;
        retryCount++;

        try {
          const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
          if (!iframeDoc || !iframeDoc.documentElement) {
            setTimeout(attemptScale, 500);
            return;
          }
          // 重置内部样式
          iframeDoc.body.style.margin = '0';
          iframeDoc.body.style.padding = '0';
          iframeDoc.body.style.overflowX = 'hidden';
          iframeDoc.documentElement.style.margin = '0';
          iframeDoc.documentElement.style.padding = '0';

          // 计算缩放比例
          const contentWidth = iframeDoc.documentElement.scrollWidth;
          if (contentWidth > targetWidth && !['mp4'].includes(this.ext)) {
            const scale = targetWidth / contentWidth;
            iframeDoc.documentElement.style.transform = `scale(${scale})`;
            iframeDoc.documentElement.style.transformOrigin = `0 0px`;
            if (!['txt'].includes(this.ext)) {
              iframeDoc.documentElement.style.width = `${contentWidth}px`;
            }
          } else {
            iframeDoc.documentElement.style.transform = 'none';
            iframeDoc.documentElement.style.margin = '0 auto';
          }
        } catch (error) {
          setTimeout(attemptScale, 500);
        }
      };
      attemptScale();
    },
  },
  created() {
    this.init();
  },
  mounted() {},
  beforeDestroy() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
    }
  },
};
</script>

<style lang="less" scoped>
.attachment-view {
  width: 100%;
  height: 100%;

  .view {
    width: 100%;
    height: 100%;
    margin: 0 auto;

    box-sizing: border-box;
    background-color: #fafafa;
    border-radius: 8px;

    .no-img-view {
      width: 100%;
      height: 100%;
      border-radius: 0 0 8px 8px;
    }
    .img-view {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      border-radius: 0 0 8px 8px;

      img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
      }
    }
    .txvideo-view {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      overflow: hidden;
      border-radius: 0 0 8px 8px;
    }
    .mp3-view {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 0 0 8px 8px;

      audio {
        width: 80%;
        max-width: 400px;
      }
    }
  }
}
/* 全局样式确保生效 */
</style>
