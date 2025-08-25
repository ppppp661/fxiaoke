<template>
  <faci-widget-frame mode="wide mini" :mini-max-width="200" :style="{ 'margin-top': '8px' }">
    <div slot="wide">
      <div class="knowledge-summary-wrapper">
        <div class="title-wrapper">
          <div class="title-left">
            <img
              src="https://a9.fspage.com/FSR/weex/mfg-ai/knowledge/component-title-headicon.svg"
              alt=""
              class="title-icon"
            />
            <span class="title" :title="title">{{ title }}</span>
          </div>
          <div class="knowledge-summary-expand_collapse_btns" @click="expandCollapse">
            <ExpandCollapseBtn :is-expand="isExpand" />
          </div>
        </div>

        <div v-show="isExpand" class="knowledge-summary-content">
          {{ detailData[bindField] }}
        </div>
      </div>
    </div>
    <!-- 这个组件目前不能放到右边去，所以没法收起，不需要开发 mini 那么快 -->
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
 * @description 「AI知识条目」对象的「知识摘要」组件
 */
import ExpandCollapseBtn from './ExpandCollapseBtn.vue';
export default {
  name: 'KnowledgeSummary',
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
      bindField: 'summary', // 该组件内容所使用的字段
      title: '', //组件标题
    };
  },
  created() {
    // console.log('KnowledgeSummary this.compInfo', this.compInfo);
    this.init();
    this.bindField = this.compInfo?.bindField || this.bindField;
    this.title = this.compInfo.header;
  },
  methods: {
    beforeParse(data) {
      const rfmInfo = _.findWhere(data.layout.components, { api_name: 'rfm_analysis' });
      if (rfmInfo) {
        rfmInfo.no_title_container = true;
      }
      return data;
    },
    init() {
      this.detailData = this.$context.getData() || {};
    },
    expandCollapse() {
      this.isExpand = !this.isExpand;
    },
    expandComp() {
      // 展开组件
      this.$context.emit('root.layout', true);
      this.$context.emit('root.scrollTo', this.$el);
    },
  },
};
</script>

<style lang="less" scoped>
.knowledge-summary-wrapper {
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
  .knowledge-summary-expand_collapse_btns {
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
  .knowledge-summary-content {
    margin-top: 10px;
    line-height: 20px;
    font-size: 14px;
    color: #181c25;
  }
  .knowledge-summary-footer {
    margin-top: 17px;
    font-size: 11px;
    color: #c1c5ce;

    .knowledge-summary-footer-text {
      line-height: 20px;
    }
  }
}
.knowledge-general-program-mini-wrapper {
  cursor: pointer;
  margin: 8px 0 8px 0;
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
