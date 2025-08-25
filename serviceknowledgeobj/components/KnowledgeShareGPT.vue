<template>
  <faci-widget-frame mode="wide mini" :mini-max-width="200">
    <div slot="wide">
      <div class="knowledge-sharegpt-wrapper">
        <AgentChatForObject></AgentChatForObject>
      </div>
    </div>
    <!-- 这个组件目前不能放到右边去，所以没法收起，不需要开发 mini 那么快 -->
    <div slot="mini" class="knowledge-general-program-mini-wrapper" @click="expandComp">
      <div class="mini-item">
        <div class="mini-icon"><span class="fx-icon-AI"></span></div>
        <div class="mini-title">{{ title }}</div>
      </div>
    </div>
  </faci-widget-frame>
</template>

<script>
export default {
  name: 'KnowledgeShareGPT',
  components: {
    AgentChatForObject: async () => (await Fx.getBizComponent('paasbiz', 'AgentChatForObject'))(),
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
      title: '', //组件标题
    };
  },
  created() {
    this.title = this.compInfo.header;
  },
  methods: {
    expandComp() {
      // 展开组件
      this.$context.emit('root.layout', true);
      this.$context.emit('root.scrollTo', this.$el);
    },
  },
};
</script>
<style lang="less" scoped>
.knowledge-sharegpt-wrapper {
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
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
    .fx-icon-AI::before {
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
