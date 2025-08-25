<template>
  <faci-widget-frame mode="wide mini" :mini-max-width="200">
    <div slot="wide">
      <div class="component-knowledge-content-wrapper">
        <div class="expand-panel-btn" @click="expandPanel">
          <ExpandCollapseBtn :is-expand="isExpanded" />
        </div>
        <div v-show="isExpanded" class="component-content">
          <div class="no-permission" v-if="!contentViewPermission">
            <KnowledgeContentNoPermission />
          </div>
          <div v-else class="knowledge-content">
            <div class="knowledge-content-iframe" v-show="contentIsReady && loadingtwosecond">
              <iframe
                :srcdoc="htmlContent"
                frameborder="0"
                width="100%"
                scrolling="no"
                :height="iframeHeight"
                @load="handleIframeLoad"
                ref="iframe"
              ></iframe>
            </div>
            <div class="no-ready" v-show="!(contentIsReady && loadingtwosecond)">
              <img
                class="loading-img"
                src="https://a9.fspage.com/FSR/weex/mfg-ai/knowledge/knowledge-loading-icon.svg"
              />
              <div class="loading-txt">{{ $t('mfg-ai.knowledge.loading') }}</div>
              <!-- 加载中 -->
            </div>
            <div
              class="knowledge-attachment-content"
              v-show="contentIsReady && loadingtwosecond"
              :style="{
                marginTop: htmlContent && allAttachments.length > 0 ? '10px' : '0',
              }"
            >
              <div
                class="knowledge-attachment-item"
                v-for="(attachment, index) in allAttachments"
                :key="attachment.path"
              >
                <div class="knowledge-attachment-content-wrapper">
                  <div class="knowledge-attachment-item-info">
                    <div :class="`knowledge-attachment-item-icon ${attachment.__iconClass}`"></div>
                    <div class="knowledge-attachment-item-name" :title="attachment.filename">
                      {{ attachment.filename }}
                    </div>
                  </div>
                  <div class="knowledge-attachment-item-btns">
                    <div
                      :class="['knowledge-attachment-item-btn', canPreview(attachment) ? '' : 'disabled']"
                      @click="
                        canPreview(attachment)
                          ? previewAttachOut(
                              attachment.path,
                              attachment.filename,
                              attachment.download_path,
                              attachment.ext,
                              attachment.signedUrl
                            )
                          : null
                      "
                    >
                      <span
                        class="fx-icon-fullscreen"
                        v-if="index === 0 && attachment.preview_path && existInnerPreview"
                      ></span>
                      <span class="fx-icon-show" v-else></span>
                      <span v-if="index === 0 && attachment.preview_path && existInnerPreview">{{ $t('全屏') }}</span>
                      <span v-else>{{ $t('预览') }}</span>
                    </div>
                    <div
                      :class="['knowledge-attachment-item-btn', attachment.download_path ? '' : 'disabled']"
                      @click="
                        attachment.download_path
                          ? downloadAttachment(attachment.download_path, attachment.path, index)
                          : null
                      "
                    >
                      <span :class="['fx-icon-download', attachment.download_path ? '' : 'disabled']"></span>
                      <span>{{ $t('下载') }}</span>
                    </div>
                  </div>
                </div>
                <div
                  class="knowledge-attachment-view"
                  v-if="index === 0 && attachment.preview_path && existInnerPreview"
                >
                  <AttachmentView
                    :path="attachment.path"
                    :ext="attachment.ext"
                    :fileName="attachment.filename"
                    :oldPreviewPath="attachment.preview_path"
                    :sourceOrigin="sourceOrigin"
                    :signedUrl="attachment.signedUrl"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div slot="mini" class="knowledge-general-program-mini-wrapper" @click="expandComp">
      <div class="mini-item">
        <div class="mini-icon" :title="title"><span class="fx-icon-obj-app195"></span></div>
        <div class="mini-title">{{ title }}</div>
      </div>
    </div>
  </faci-widget-frame>
</template>

<script>
import ExpandCollapseBtn from './ExpandCollapseBtn.vue';
import AttachmentView from './AttachmentView.vue';
import { imagePreviewService } from '@/widgets/image-preview/imagePreviewService';
import KnowledgeContentNoPermission from './KnowledgeContentNoPermission.vue';
import FullScreenVideoModal from './TXVideoViewFull.vue';
import Image from '@/modules/superform/components/image/Image.vue';
import AudioFullScreenVue from './AudioFullScreen.vue';
import { VIDEO_TYPE, DOC_TYPE, IMAGE_TYPE, AUDIO_TYPE, ALL_TYPE } from '../constants';
export default {
  name: 'KnowledgeContent',
  components: {
    ExpandCollapseBtn,
    KnowledgeContentNoPermission,
    AttachmentView,
    FullScreenVideoModal,
    Image,
    AudioFullScreenVue,
  },
  props: {
    mode: {
      type: String,
      default: 'wide',
    },
    compInfo: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      detailData: {}, // 「知识条目」对象的详情页数据
      isExpanded: true, // 整个面板（整个业务组件）的展开/收起：true 展开，false 收起
      iframeHeight: 0, // iframe 的高度
      htmlContent: '', // 知识内容的内容
      contentViewPermission: false, // 是否具有访问权限
      bindField: ['material_message', 'large_attachment'], // 该组件内容所使用的默认字段内容
      allAttachments: [], // 所有附件信息
      previewUrl: '', //存储预览url
      downloadPath: '',
      signedUrl: '',
      netdiskfileId: '',
      sourceOrigin: '',
      title: '', //组件标题名
      currentObserver: null,
      contentIsReady: false, //知识内容资源是否加载完毕
      loadingtwosecond: false, //知识内容加载时间最少要2s
      existInnerPreview: false, //是否存在页内预览
    };
  },

  methods: {
    init() {
      this.detailData = this.$context.getData() || {};
      // 优先读取 rich_text（图文内容），其次读取 text（文字内容），如果还是没有内容的话，后端就不 下发业务组件了。
      this.htmlContent = this.detailData.rich_text || this.detailData.text;
      this.bindField.forEach(field => {
        this.allAttachments.push(...(this.detailData[field] || []));
      });
      this.checkInPagePre();
      this.allAttachmentsSort();
      this.allAttachments.forEach(attachment => {
        // 获取附件的图标类名，eg.'crm-ico-file crm-ico-pic'
        attachment.__iconClass = CRM.util.getFileIco(attachment.filename);
      });
      this.contentViewPermission = this.detailData.content_view_permission || false;
      this.sourceOrigin = this.detailData.integration_source || '';
      this.netdiskfileId = this.detailData.integration_data_id || '';
      this.title = this.compInfo.header;
    },
    canPreview(attachment) {
      if (!attachment) return false;
      return attachment.preview_path && attachment.ext && ALL_TYPE.includes(attachment.ext);
    },
    /**
     * 展开/收起整个业务组件的面板
     */
    expandPanel() {
      this.isExpanded = !this.isExpanded;
    },
    /**
     * @description 获取 iframe 高度，并展示 iframe 内容。不需要折叠，直接展开展示。
     *
     * 如果只用 scrollHeight 获取高度的话，会导致，有些页面里，获取的 iframe 高度比 html 高度要少；
     * 如果只用 observedHeight 获取高度的话，会导致，有些页面里，获取的 iframe 高度为零。
     * 所以，需要同时使用 scrollHeight 和 observedHeight 来获取高度，取最大值。
     */
    handleIframeLoad(event) {
      setTimeout(() => {
        this.loadingtwosecond = true;
      }, 1500);
      // 获取iframe元素
      const iframeEle = event.target; // 这行代码相当于：const iframeEle = this.$refs.iframe;
      const iframeDoc = iframeEle.contentWindow.document;
      const body = iframeDoc.body;
      const style = iframeDoc.createElement('style');
      const images = iframeDoc.querySelectorAll('img');
      const videos = iframeDoc.querySelectorAll('video');
      style.textContent = `
    body { margin: 0 !important;height:auto !important ;min-height:0 !important;}
    body > :first-child,
    body > :first-child > :first-child,
    body > :first-child > :first-child > :first-child,
    body > :first-child > :first-child > :first-child > :first-child {
      margin-top: 0 !important;
    }
    body > :last-child,
    body > :last-child > :last-child,
    body > :last-child > :last-child > :last-child,
    body > :last-child > :last-child > :last-child > :last-child {
      margin-bottom: 0 !important;
    }
    body img {
      max-width: 100%;
      height: auto;
    }
    html{height:${this.iframeHeight} !important}
  `;
      const list = Array.from(images).map((img, index) => ({
        label: `fileName_${index}`,
        url: img.src,
        thumbUrl: img.src,
      }));
      console.log(images);
      videos.forEach((video, index) => {
        video.style.maxWidth = '80%';
        img.style.height = 'auto';
      });
      images.forEach((img, index) => {
        img.style.maxWidth = '80%';
        img.style.height = 'auto'; // 保持等比例
        img.style.cursor = 'pointer';
        // 添加点击事件
        img.addEventListener('click', () => {
          console.log('img.src', img.src, index);
          // 调用图片预览服务
          imagePreviewService.create({
            list,
            active: index, // 设置当前点击的图片为激活状态
          });
        });
      });
      iframeDoc.head.appendChild(style);

      const initHeight = () => {
        const scrollHeight = body.scrollHeight;
        this.iframeHeight = scrollHeight;
        // 在高度计算后添加预览事件
      };
      const updateHeight = () => {
        requestAnimationFrame(() => {
          const scrollHeight = body.scrollHeight;
          this.iframeHeight = scrollHeight;
        });

        // 高度更新时重新自适应
      };
      initHeight();
      this.contentIsReady = true;
      this.currentObserver = new ResizeObserver(updateHeight);
      this.currentObserver.observe(iframeDoc.documentElement);
    },

    previewAttachment(previewPath, filePath, index) {
      if (!previewPath) {
        return;
      }
      this.previewUrl = previewPath;
    },
    async checkUrlExit(url) {
      try {
        //向目标地址发送一个GET请求，看看图片资源是否存在
        const response = await fetch(url, { method: 'GET' });
        return response.ok;
      } catch (error) {
        console.error('请求失败:', error);
        return false;
      }
    },
    async getImgUrl(filePath) {
      let filePath_ = FS.util.getFscLink(filePath);
      const defaultUrl = 'https://a9.fspage.com/FSR/weex/avatar/object_list/images/list_default_icon.png';
      //如果不存在返回一个默认图片
      const exist = await this.checkUrlExit(filePath_);
      if (!exist) {
        return defaultUrl;
      } else {
        return filePath_;
      }
    },
    //确保filePath存在后缀名，若filePath没有后缀，则将后缀补充到filePath尾部
    ensurePathExtension(path, ext) {
      if (!path || !ext) return path; // 如果 path 或 ext 为空，直接返回原 path
      const lastDotIndex = path.lastIndexOf('.');
      if (lastDotIndex <= 0) {
        return `${path}.${ext}`;
      }
      return path;
    },
    //全屏预览
    async previewAttachOut(filePath, fileName, fileDownload, fileExt, signedUrl) {
      filePath = this.ensurePathExtension(filePath, fileExt);
      const isTXVdieo = path => /\.m3u8$/i.test(path);

      if (IMAGE_TYPE.includes(fileExt)) {
        const url_ = signedUrl;
        // 图片
        const list = [
          {
            label: fileName,
            url: url_,
            thumbUrl: url_,
            downloadUrl: fileDownload,
          },
        ];
        imagePreviewService.create({ list, active: 0 });
      } else if (AUDIO_TYPE.includes(fileExt)) {
        const ComponentClass = Vue.extend(AudioFullScreenVue);
        const instance = new ComponentClass({
          propsData: {
            url: signedUrl,
            fileName: fileName,
          },
        });
        instance.$mount();
        document.body.appendChild(instance.$el);
        instance.$on('close', () => {
          document.body.removeChild(instance.$el);
          instance.$destroy();
        });
      } else if (isTXVdieo(filePath)) {
        // const TXVideoViewFullVue = () => import('./TXVideoViewFullVue.vue');
        const ComponentClass = Vue.extend(FullScreenVideoModal);
        const instance = new ComponentClass({
          propsData: {
            url: filePath,
          },
        });
        instance.$mount();
        document.body.appendChild(instance.$el);
        instance.$on('close', () => {
          document.body.removeChild(instance.$el);
          instance.$destroy();
        });
      } else if (this.sourceOrigin === 'NetworkDisk' && ALL_TYPE.includes(fileExt)) {
        Fx.async('base-modules/file-preview/index', FilePreview => {
          const vm = this;
          FilePreview.preview({
            fileId: this.netdiskfileId,
            fileName: fileName || filePath,
            getTokenHandle: function (callback) {
              // 直接调用 util.FHHApi 获取 Token
              CRM.util.FHHApi({
                url: '/EM1HNDL/NetDisk/PreviewFile',
                data: {
                  FileID: vm.netdiskfileId,
                },
                success: responseData => {
                  if (responseData.Result && responseData.Result.StatusCode === 0) {
                    var tokenID = responseData.Value.TokenID;
                    callback && callback(tokenID); // 返回 Token 给 FilePreview
                  }
                },
                error: error => {
                  console.error('请求失败:', error);
                  callback && callback(null);
                },
              });
            },
            zIndex: 10000,
          });
        });
      } else if (ALL_TYPE.includes(fileExt)) {
        //pdf等文件
        Fx.async('base-modules/file-preview/index', FilePreview => {
          FilePreview.preview({
            fileId: 1,
            fileName: fileName || filePath,
            filePath: filePath,
            zIndex: 10000,
          });
        });
      } else {
        //不符合预览条件的文件
        FS.crmUtil.alert($t('mfg-ai.knowledge.unable_preview')); //'当前格式暂不支持预览'
      }
    },
    expandComp() {
      // 展开组件
      this.$context.emit('root.layout', true);
      this.$context.emit('root.scrollTo', this.$el);
    },
    checkInPagePre() {
      this.allAttachments.forEach(attachment => {
        if (ALL_TYPE.includes(attachment.ext)) {
          this.existInnerPreview = true;
          return;
        }
      });
    },
    allAttachmentsSort() {
      this.allAttachments.sort((a, b) => {
        const aIsM3U8 = a.ext.toLowerCase() === 'm3u8';
        const bIsM3U8 = b.ext.toLowerCase() === 'm3u8';
        const aIsVideo = VIDEO_TYPE.includes(a.ext.toUpperCase());
        const bIsVideo = VIDEO_TYPE.includes(b.ext.toUpperCase());
        const aIsDoc = DOC_TYPE.includes(a.ext.toLowerCase());
        const bIsDoc = DOC_TYPE.includes(b.ext.toLowerCase());

        // m3u8 files first
        if (aIsM3U8 && !bIsM3U8) return -1;
        if (!aIsM3U8 && bIsM3U8) return 1;

        // Other video formats next
        if (aIsVideo && !bIsVideo) return -1;
        if (!aIsVideo && bIsVideo) return 1;

        // Document formats after videos
        if (aIsDoc && !bIsDoc) return -1;
        if (!aIsDoc && bIsDoc) return 1;

        // All other formats by alphabetical order
        return a.ext.localeCompare(b.ext);
      });
    },

    //TODO：下载附件
    downloadAttachment(downloadPath, filePath, index) {
      if (!downloadPath) {
        return;
      }
      window.open(downloadPath, '_blank');
    },
  },
  //TODO: 预览附件
  created() {
    this.init();
    this.bindField = this.compInfo?.bindField || this.bindField;
  },

  mounted() {
    if (this.allAttachments.length > 0) {
      const attachment = this.allAttachments[0];
      this.previewAttachment(attachment.preview_path, attachment.path, 0);
      this.allAttachments[0].download_path;
    }
  },
  beforeDestroy() {
    if (this.currentObserver) {
      this.currentObserver.disconnect();
    }
  },
};
</script>

<style lang="less" scoped>
/deep/ .fx-object-detail .top .title {
  background-color: red;
}
.component-knowledge-content-wrapper {
  position: relative;

  .expand-panel-btn {
    position: absolute;
    top: -31px;
    right: 0;
    width: 16px;
    height: 16px;
    border-radius: 14px;
    background: #f2f4fb;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.4s ease;
    cursor: pointer;
  }
  .component-content {
    font-size: 14px;
    color: #000000;
    .no-ready {
      height: 289px;
      width: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      .loading-img {
        animation: fx-spin 1s linear infinite;
      }
      .loading-txt {
        color: #91959e;
        font-size: 12px;
        margin-top: 9px;
      }
      @keyframes fx-spin {
        0% {
          transform: rotate(0deg);
        }
        100% {
          transform: rotate(360deg);
        }
      }
    }
    .knowledge-attachment-content {
      .knowledge-attachment-item {
        margin-bottom: 10px;
        border: 1px solid #dee1e8;
        border-radius: 8px;
        .knowledge-attachment-content-wrapper {
          height: 48px;
          padding: 0 12px;

          display: flex;
          justify-content: space-between;
          align-items: center;
          .knowledge-attachment-item-info {
            display: flex;
            gap: 10px;
            align-items: center;
            justify-content: center;
            overflow: hidden;

            .knowledge-attachment-item-icon {
              min-width: 20px;
            }

            .knowledge-attachment-item-name {
              height: 20px;
              line-height: 20px;
              font-size: 14px;
              color: #181c25;
              overflow: hidden;
              text-overflow: ellipsis;
              white-space: nowrap;
            }
          }
          .knowledge-attachment-item-btns {
            display: flex;
            align-items: center;
            justify-content: center;

            .knowledge-attachment-item-btn {
              padding: 0 6px;
              min-width: 65px;
              height: 24px;
              box-sizing: border-box;
              display: flex;
              gap: 4px;
              align-items: center;
              justify-content: center;
              cursor: pointer;
              color: #181c25;
              font-size: 12px;
              .fx-icon-fullscreen::before,
              .fx-icon-download::before {
                color: #181c25;
              }

              &.disabled {
                color: #c1c5ce;
                cursor: not-allowed;
                .fx-icon-show::before,
                .fx-icon-fullscreen::before,
                .fx-icon-download::before {
                  color: #c1c5ce;
                }
              }
            }
          }
        }
        .knowledge-attachment-view {
          border-top: 1px solid #dee1e8;
          width: 100%;
          aspect-ratio: 984/553;
        }
      }
    }
  }
}
.knowledge-general-program-mini-wrapper {
  cursor: pointer;
  width: 100%;
  .mini-item {
    color: #181c25;
    display: flex;
    align-items: center;
    flex-direction: column;
    width: 100%;
    .fx-icon-obj-app195::before {
      color: #181c25;
    }
    .mini-title {
      font-size: 9px;
      width: 90%;
      text-align: center;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
  }
}
.disabled {
  color: #c1c5ce;
}
</style>
