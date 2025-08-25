<template>
  <faci-widget-frame mode="wide mini" :mini-max-width="200" :show-header="false" :style="{ 'margin-top': '8px' }">
    <div slot="wide">
      <div class="knowledge-general-program-wrapper">
        <div class="title-wrapper">
          <div class="title-left">
            <img
              src="https://a9.fspage.com/FSR/weex/mfg-ai/knowledge/component-title-headicon.svg"
              alt=""
              class="title-icon"
            />
            <span class="title" :title="title">{{ title }}</span>
          </div>
          <div class="knowledge-general-program-expand_collapse_btns" @click="expandCollapse">
            <ExpandCollapseBtn :is-expand="isExpanded" />
          </div>
        </div>

        <div v-show="isExpanded" class="knowledge-general-program-content">
          <iframe
            :srcdoc="detailData[bindField]"
            frameborder="0"
            width="100%"
            scrolling="no"
            :height="iframeHeight"
            @load="handleIframeLoad"
            ref="iframe"
          ></iframe>
          <div v-if="hasOverflowContent" class="knowledge-general-program-more-btn" @click="displayOrHideMore">
            <span class="knowledge-general-program-more-btn-text">{{
              isContentExpanded
                ? $t('es.ai-card__session-aside.action.expand_more')
                : $t('es.ai-card__session-aside.action.collapse')
            }}</span>
            <span
              :class="[
                'knowledge-general-program-more-btn-icon',
                isContentExpanded ? 'fx-icon-arrow-down2' : 'fx-icon-arrow-up2',
              ]"
            ></span>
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
/**
 * @description 「AI知识条目」对象的「知识大纲」组件
 */
import ExpandCollapseBtn from './ExpandCollapseBtn.vue';
import { KNOWLEDGE_GENERAL_PROGRAM_HEIGHT } from '../constants.js';
export default {
  name: 'EserviceKnowledgeGeneralProgram',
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
      detailData: {}, // 「知识条目」对象的详情页数据
      isExpanded: true, // 整个面板（整个业务组件）的展开/收起：true 展开，false 收起
      hasOverflowContent: false, // 是否显示“展开更多/收起”按钮，当 iframe 高度大于 KNOWLEDGE_GENERAL_PROGRAM_HEIGHT 时，也就是内容溢出时，显示该按钮
      isContentExpanded: false, // 显示“展开更多”按钮还是“收起”按钮，true “展开更多”按钮，false “收起”按钮
      iframeHeight: 0, // iframe 的高度
      contentMaxHeight: 0, // 展开更多后的 iframe 的高度
      bindField: 'general_program', // 该组件内容所使用的默认字段内容
      title: '', //组件标题
      currentObserver: null,
    };
  },
  methods: {
    init() {
      this.detailData = this.$context.getData() || {};
      this.title = this.compInfo.header;
    },

    /**
     * 展开/收起整个业务组件的面板
     */
    expandCollapse() {
      this.isExpanded = !this.isExpanded;
      // 如果是展开状态，且显示“展开更多”按钮，
      // 则将 iframe 高度设置为 KNOWLEDGE_GENERAL_PROGRAM_HEIGHT，并显示“展开更多”按钮
      if (this.isExpanded && this.hasOverflowContent) {
        this.iframeHeight = KNOWLEDGE_GENERAL_PROGRAM_HEIGHT;
        this.isContentExpanded = true;
      }
    },
    handleIframeLoad() {
      const iframe = this.$refs.iframe;
      const iframeDoc = iframe.contentWindow.document;
      const body = iframeDoc.body;
      const style = iframeDoc.createElement('style');
      style.textContent = `
    body { margin: 0 !important; }
    body > :first-child { margin-top: 0 !important; }
    body > :last-child { margin-bottom: 0 !important; }
  `;
      iframeDoc.head.appendChild(style);
      const initHeight = () => {
        const contentMaxHeight = body.scrollHeight;
        this.contentMaxHeight = contentMaxHeight;

        if (contentMaxHeight > KNOWLEDGE_GENERAL_PROGRAM_HEIGHT) {
          // 如果 iframe 里面的内容高度大于 KNOWLEDGE_GENERAL_PROGRAM_HEIGHT，则默认折叠显示
          this.hasOverflowContent = true;
          this.isContentExpanded = true;
          this.iframeHeight = KNOWLEDGE_GENERAL_PROGRAM_HEIGHT;
        } else {
          this.iframeHeight = contentMaxHeight;
        }
      };
      // 获取 iframe 里面的内容的完整高度
      const updateHeight = () => {
        const contentMaxHeight = body.scrollHeight;
        this.contentMaxHeight = contentMaxHeight;

        if (contentMaxHeight > KNOWLEDGE_GENERAL_PROGRAM_HEIGHT) {
          // 如果 iframe 里面的内容高度大于 KNOWLEDGE_GENERAL_PROGRAM_HEIGHT，则默认折叠显示
          this.hasOverflowContent = true;
          if (!this.isContentExpanded) {
            this.iframeHeight = contentMaxHeight;
          } else {
            this.iframeHeight = KNOWLEDGE_GENERAL_PROGRAM_HEIGHT;
          }
        } else {
          this.hasOverflowContent = false;
          this.iframeHeight = contentMaxHeight;
        }
      };
      initHeight();
      this.currentObserver = new ResizeObserver(updateHeight);
      this.currentObserver.observe(iframeDoc.documentElement);
    },
    // 展开/收起更多
    displayOrHideMore() {
      this.isContentExpanded = !this.isContentExpanded;
      if (this.isContentExpanded) {
        this.iframeHeight = KNOWLEDGE_GENERAL_PROGRAM_HEIGHT;
      } else {
        this.iframeHeight = this.contentMaxHeight;
      }
    },
    expandComp() {
      // 展开组件
      this.$context.emit('root.layout', true);
      this.$context.emit('root.scrollTo', this.$el);
    },
    beforeDestroy() {
      this.currentObserver?.disconnect();
    },
  },
  created() {
    this.init();
    this.bindField = this.compInfo?.bindField || this.bindField;
    console.log('大纲内容', this.detailData[this.bindField]);
  },
};
</script>

<style lang="less" scoped>
.knowledge-general-program-wrapper {
  position: relative;
  background-color: #fff;
  border-radius: 8px;
  padding: 24px;

  .title-wrapper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 18px;
    line-height: 18px;
    .title-left {
      display: flex;
      align-items: center;
      .title-icon {
        margin-right: 4px;
      }
      .title {
        font-size: 15px;
        font-weight: bold;
        color: #181c25;
        line-height: 28px;
      }
    }
  }

  .knowledge-general-program-expand_collapse_btns {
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
  .knowledge-general-program-content {
    margin-top: 10px;
    line-height: 20px;
    font-size: 14px;
    color: #181c25;

    .knowledge-general-program-more-btn {
      display: flex;
      align-items: center;
      cursor: pointer;
      margin-top: 10px;

      .knowledge-general-program-more-btn-text {
        font-size: 13px;
        color: #0c6cff;
      }

      .knowledge-general-program-more-btn-icon::before {
        margin-left: 4px;
        font-size: 13px;
        color: #0c6cff;
      }
    }
  }
  .knowledge-general-program-footer {
    margin-top: 17px;
    font-size: 11px;
    color: #c1c5ce;

    .knowledge-general-program-footer-text {
      line-height: 20px;
    }
  }
}
.knowledge-general-program-mini-wrapper {
  margin: 8px 0 8px 0;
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
</style>
