<template>
  <faci-widget-frame :mode="mode" :mini-max-width="200">
    <div slot="wide">
      <div class="component-knowledge-content-wrapper">
        <div class="expand-panel-btn" @click="expandPanel">
          <ExpandCollapseBtn :is-expand="isExpanded" />
        </div>
        <div v-show="isExpanded" class="component-content">
          <div class="no-permission" v-if="accessPermission">
            <KnowledgeContentNoPermission />
          </div>
          <div v-else class="knowledge-content">
            <div class="knowledge-content-iframe"><iframe
            :srcdoc="htmlContent"
            frameborder="0"
            width="100%"
            scrolling="no"
            :height="iframeHeight"
            @load="handleIframeLoad"
            ref="iframe"
          ></iframe></div>
            
          <div class="knowledge-attachment-content"> 
            
              <div class="knowledge-attachment-item" v-for="(attachment, index) in allAttachments" :key="attachment.path">
            <div class="knowledge-attachment-content-wrapper">
            <div class="knowledge-attachment-item-info">
              <div :class="`knowledge-attachment-item-icon ${attachment.__iconClass}`"></div>
              <div class="knowledge-attachment-item-name">{{ attachment.filename }}</div>
            </div>
            <div class="knowledge-attachment-item-btns">
              <div
                :class="['knowledge-attachment-item-btn', attachment.preview_path ? '' : 'disabled']"
                @click="previewAttachment(attachment.preview_path, attachment.path, index)"
              >
              <span class="fx-icon-fullscreen" v-if="index === 0"></span>
                <div style="margin-top: 2px" v-else>
                  <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M0.514523 3.7144C0.184286 4.53999 0.184286 5.46098 0.514523 6.28658C1.41176 8.52965 3.58423 10.0005 6.00009 10.0005C8.41595 10.0005 10.5884 8.52965 11.4857 6.28658C11.8159 5.46098 11.8159 4.53999 11.4857 3.7144C10.5884 1.47133 8.41595 0.000488281 6.00009 0.000488281C3.58423 0.000488281 1.41176 1.47133 0.514523 3.7144ZM10.5572 5.91518C9.81181 7.7786 8.00704 9.00049 6.00009 9.00049C3.99313 9.00049 2.18837 7.7786 1.443 5.91518C1.20813 5.328 1.20813 4.67297 1.443 4.08579C2.18837 2.22238 3.99313 1.00049 6.00009 1.00049C8.00704 1.00049 9.81181 2.22238 10.5572 4.08579C10.792 4.67297 10.792 5.328 10.5572 5.91518Z"
                      fill="#181C25"
                    />
                    <path
                      d="M6.00009 6.50049C5.17166 6.50049 4.50009 5.82892 4.50009 5.00049C4.50009 4.17206 5.17166 3.50049 6.00009 3.50049C6.82852 3.50049 7.50009 4.17206 7.50009 5.00049C7.50009 5.82892 6.82852 6.50049 6.00009 6.50049ZM6.00009 7.50049C7.3808 7.50049 8.50009 6.3812 8.50009 5.00049C8.50009 3.61978 7.3808 2.50049 6.00009 2.50049C4.61938 2.50049 3.50009 3.61978 3.50009 5.00049C3.50009 6.3812 4.61938 7.50049 6.00009 7.50049Z"
                      fill="#181C25"
                    />
                  </svg>
                </div>
                
                <span v-if="index === 0">{{ $t('全屏') }}</span>
                <span v-else>{{ $t('预览') }}</span>
              </div>
              <div
                :class="['knowledge-attachment-item-btn', attachment.download_path ? '' : 'disabled']"
                @click="downloadAttachment(attachment.download_path, attachment.path, index)"
              >
                <span class="fx-icon-download"></span>
                <span>{{ $t('下载') }}</span>
              </div>
            </div>
            </div>
              <div class="knowledge-attachment-view" v-if="index===0">
              <AttachmentView :previewUrl="previewUrl" />
            </div>
          </div>
   
          </div>
          
          </div>
          
        </div>
      </div>
    </div>
  </faci-widget-frame>
</template>

<script>
import { updateKnowledgeAttachmentCount } from '../api.js';
import ExpandCollapseBtn from './ExpandCollapseBtn.vue';
import AttachmentView from './AttachmentView.vue';
import KnowledgeContentNoPermission from './KnowledgeContentNoPermission.vue';
export default {
  name: 'KnowledgeAttachment',
  components: {
    ExpandCollapseBtn,
    KnowledgeContentNoPermission,
    AttachmentView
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
      accessPermission: false, // 是否具有访问权限
      bindField: ['material_message', 'large_attachment'], // 该组件内容所使用的默认字段内容
      allAttachments: [], // 所有附件信息
      previewUrl: '',//存储预览url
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
      this.allAttachments.forEach(attachment => {
        // 获取附件的图标类名，eg.'crm-ico-file crm-ico-pic'
        attachment.__iconClass = CRM.util.getFileIco(attachment.filename);
      });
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
      // 获取iframe元素
      const iframeEle = event.target; // 这行代码相当于：const iframeEle = this.$refs.iframe;
      const scrollHeight = iframeEle.contentWindow.document.documentElement.scrollHeight; // 通过 iframe 的 contentWindow 获取 iframe 的 html 元素的高度
      // console.log('handleIframeLoad scrollHeight', scrollHeight);

      // 创建一个ResizeObserver
      const resizeObserver = new ResizeObserver(entries => {
        let entry = entries[0];
        let observedHeight = entry.contentRect.height; // 通过 ResizeObserver 获取 iframe 的 html 元素的高度
        // console.log('handleIframeLoad observedHeight', observedHeight);
        const contentMaxHeight = Math.max(observedHeight, scrollHeight);
        this.iframeHeight = contentMaxHeight;
      });
      // 开始监控iframe的 html 元素。注意，html > body，所以要监听 html 元素的高度
      resizeObserver.observe(iframeEle.contentWindow.document.documentElement);
    },
    previewAttachment(previewPath, filePath, index){
    if (!previewPath) {
        return;
      }
      this.previewUrl = previewPath;
  },
  //TODO：下载附件
  downloadAttachment(){
      if (!downloadPath) {
          return;
        }
       window.open(downloadPath, '_blank');
    }
  },
  //TODO: 预览附件
  created() {
    this.init();
    this.bindField = this.compInfo?.bindField || this.bindField;
  },
  mounted(){
    if(this.allAttachments.length>0){
      const attachment=this.allAttachments[0]
      this.previewAttachment(attachment.preview_path, attachment.path, 0)
    }
    // console.log("allAttachments:",this.allAttachments)
  }

};
</script>

<style lang="less" scoped>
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
    .knowledge-attachment-content{
      .knowledge-attachment-item{
        margin-bottom: 10px;
        border: 1px solid #dee1e8;
        border-radius: 8px;
        .knowledge-attachment-content-wrapper{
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
          gap: 10px;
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
            .fx-icon-fullscreen::before {
              color: #181c25;
            }

            .fx-icon-download::before {
              color: #181c25;
            }
          }
        }
        }
        .knowledge-attachment-view{
          border-top: 1px solid #dee1e8;
          height: 332px;
          width: 100%;
        }
      }
    }
  
        .disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background-color: #f2f4fb;
        }
  }
}
</style>



<!--
<template>
  <faci-widget-frame :mode="mode" :mini-max-width="200">
    <div slot="wide">
      <div class="knowledge-attachment-wrapper">
        <div class="knowledge-attachment-expand_collapse_btns" @click="expandCollapse">
          <ExpandCollapseBtn :is-expand="isExpand" />
        </div>
        <div v-show="isExpand" class="knowledge-attachment-content">
          <div class="knowledge-attachment-item" v-for="(attachment, index) in allAttachments" :key="attachment.path">
            <div class="knowledge-attachment-item-info">
              <div :class="`knowledge-attachment-item-icon ${attachment.__iconClass}`"></div>
              <div class="knowledge-attachment-item-name">{{ attachment.filename }}</div>
            </div>
            <div class="knowledge-attachment-item-btns">
              <div
                :class="['knowledge-attachment-item-btn', attachment.preview_path ? '' : 'disabled']"
                @click="previewAttachment(attachment.preview_path, attachment.path, index)"
              >
                <div style="margin-top: 2px">
                  <svg width="12" height="10" viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M0.514523 3.7144C0.184286 4.53999 0.184286 5.46098 0.514523 6.28658C1.41176 8.52965 3.58423 10.0005 6.00009 10.0005C8.41595 10.0005 10.5884 8.52965 11.4857 6.28658C11.8159 5.46098 11.8159 4.53999 11.4857 3.7144C10.5884 1.47133 8.41595 0.000488281 6.00009 0.000488281C3.58423 0.000488281 1.41176 1.47133 0.514523 3.7144ZM10.5572 5.91518C9.81181 7.7786 8.00704 9.00049 6.00009 9.00049C3.99313 9.00049 2.18837 7.7786 1.443 5.91518C1.20813 5.328 1.20813 4.67297 1.443 4.08579C2.18837 2.22238 3.99313 1.00049 6.00009 1.00049C8.00704 1.00049 9.81181 2.22238 10.5572 4.08579C10.792 4.67297 10.792 5.328 10.5572 5.91518Z"
                      fill="#181C25"
                    />
                    <path
                      d="M6.00009 6.50049C5.17166 6.50049 4.50009 5.82892 4.50009 5.00049C4.50009 4.17206 5.17166 3.50049 6.00009 3.50049C6.82852 3.50049 7.50009 4.17206 7.50009 5.00049C7.50009 5.82892 6.82852 6.50049 6.00009 6.50049ZM6.00009 7.50049C7.3808 7.50049 8.50009 6.3812 8.50009 5.00049C8.50009 3.61978 7.3808 2.50049 6.00009 2.50049C4.61938 2.50049 3.50009 3.61978 3.50009 5.00049C3.50009 6.3812 4.61938 7.50049 6.00009 7.50049Z"
                      fill="#181C25"
                    />
                  </svg>
                </div>
                <span>{{ $t('预览') }}</span>
                <span v-if="attachment.preview_count !== undefined">{{ attachment.preview_count }}</span>
              </div>
              <div
                :class="['knowledge-attachment-item-btn', attachment.download_path ? '' : 'disabled']"
                @click="downloadAttachment(attachment.download_path, attachment.path, index)"
              >
                <span class="fx-icon-download"></span>
                <span>{{ $t('下载') }}</span>
                <span v-if="attachment.download_count !== undefined">{{ attachment.download_count }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 这个组件目前不能放到右边去，所以没法收起，不需要开发 mini 那么快 -->
    <!-- <div slot="mini" class="knowledge-general-program-mini-wrapper" @click="expandComp">
			<i class="p-unicode"></i>
		</div> -->
    <!--
  </faci-widget-frame>
</template>

<script>
import ExpandCollapseBtn from './ExpandCollapseBtn.vue';
import { updateKnowledgeAttachmentCount } from '../api.js';
export default {
  name: 'KnowledgeAttachment',
  components: {
    ExpandCollapseBtn,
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
      detailData: {}, // 「知识记录」对象的详情页数据
      isExpand: true, // 是否展开内容，true 展开，false 收起
      bindField: ['material_message', 'large_attachment'], // 该组件内容所使用的默认字段内容
      allAttachments: [], // 所有附件信息
    };
  },
  methods: {
    init() {
      this.detailData = this.$context.getData() || {};
      this.bindField.forEach(field => {
        this.allAttachments.push(...(this.detailData[field] || []));
      });
      this.allAttachments.forEach(attachment => {
        // 获取附件的图标类名，eg.'crm-ico-file crm-ico-pic'
        attachment.__iconClass = CRM.util.getFileIco(attachment.filename);
      });
    },
    expandCollapse() {
      this.isExpand = !this.isExpand;
    },
    previewAttachment(previewPath, filePath, index) {
      if (!previewPath) {
        return;
      }
      // 先更新「知识记录」中附件的预览数
      updateKnowledgeAttachmentCount(filePath, this.detailData._id, 'preview')
        .then(() => {
          // 更新附件预览数
          this.allAttachments[index].preview_count = Number(this.allAttachments[index].preview_count) + 1;
          // 再打开附件预览
          window.open(previewPath, '_blank');
        })
        .catch(err => {
          console.error(err);
        });
    },
    downloadAttachment(downloadPath, filePath, index) {
      if (!downloadPath) {
        return;
      }
      // 先更新「知识记录」中附件的下载数
      updateKnowledgeAttachmentCount(filePath, this.detailData._id, 'download')
        .then(() => {
          // 更新附件下载数
          this.allAttachments[index].download_count = Number(this.allAttachments[index].download_count) + 1;
          // 再打开附件下载
          window.open(downloadPath, '_blank');
        })
        .catch(err => {
          console.error(err);
        });
    },
  },
  created() {
    this.init();
    this.bindField = this.compInfo?.bindField || this.bindField;
  },
};
</script>

<style lang="less" scoped>
.knowledge-attachment-wrapper {
  position: relative;
  .knowledge-attachment-expand_collapse_btns {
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
  .knowledge-attachment-content {
    font-size: 14px;
    color: #000000;

    .knowledge-attachment-item {
      height: 44px;
      padding: 0 10px;
      border: 1px solid #dee1e8;
      border-radius: 8px;
      margin-bottom: 10px;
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
        gap: 10px;
        align-items: center;
        justify-content: center;

        .knowledge-attachment-item-btn {
          padding: 0 6px;
          min-width: 65px;
          height: 24px;
          box-sizing: border-box;
          border: 1px solid #c1c5ce;
          border-radius: 4px;
          display: flex;
          gap: 4px;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          color: #181c25;
          font-size: 12px;

          .fx-icon-download::before {
            color: #181c25;
          }
        }

        .disabled {
          opacity: 0.5;
          cursor: not-allowed;
          background-color: #f2f4fb;
        }
      }
    }
  }
}
</style>
