<template>
  <faci-widget-frame :mode="mode" :mini-max-width="200">
    <div slot="wide">
      <div class="vcrm-serviceknowledgeobj-detail-knowledgePreview">
        <iframe :src="url" ref="knowledgePreviewIframe" frameborder="0" width="100%" :height="iframeHeight"></iframe>
      </div>
    </div>
    <div slot="mini" class="vcrm-serviceknowledgeobj-detail-knowledgePreview-mini" @click="expandComp">
      <i class="p-unicode">&#xe83d;</i>
    </div>
  </faci-widget-frame>
</template>

<script>
export default {
  name: 'knowledgePreview',
  data() {
    return {
      url: '',
      iframeHeight: '600px',
    };
  },
  props: {
    mode: {
      type: String,
      default: 'wide mini',
    },
  },
  computed: {},
  methods: {
    init() {
      const data = this.$context.getData();
      const ea = (FS.getAccount() || { ea: '' }).ea;
      const url = `${origin}/proj/page/doc?ea=${ea}&id=${data._id}&esNoHeader=1&esNoFooter=1&autoGrow=1`;
      this.url = url;
    },
    expandComp() {
      // 展开组件
      this.$context && this.$context.emit('root.layout', true);
      this.$context && this.$context.emit('root.scrollTo', this.$el);
    },
    setHeight() {
      // 一开始可以刷新快点，后续资源基本加载完毕，就可以减少刷新频率
      let gap = 0;
      const timer = setInterval(() => {
        gap++;
        const $iframe = this.$refs.knowledgePreviewIframe;
        if (!$iframe) return;
        const iframeWin = $iframe.contentWindow || ($iframe.contentDocument || {}).parentWindow;
        if (!iframeWin) return;

        const minHeight = document.body.offsetHeight - this.$refs.knowledgePreviewIframe.offsetTop - 17;
        const knowledgeContentHeight = $iframe.contentWindow.document.getElementById('app').offsetHeight;

        this.iframeHeight = Math.max(minHeight, knowledgeContentHeight) + 'px';
      }, 500 * gap);
      this.$once('hook:beforeDestroy', () => {
        clearInterval(timer);
      });
    },
  },
  created() {
    this.init();
    setTimeout(() => {
      this.setHeight();
    }, 200);
  },
  beforeDestroy() {},
};
</script>

<style lang="less" scoped>
.vcrm-serviceknowledgeobj-detail-knowledgePreview {
}
.vcrm-serviceknowledgeobj-detail-knowledgePreview-mini {
  text-align: center;
  cursor: pointer;
}
</style>
