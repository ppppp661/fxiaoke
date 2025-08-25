<template>
  <faci-detail
    class="faci-detail-change"
    :apiName="apiName"
    :dataId="dataId"
    :isSlide="isSlide"
    :hooks="dHooks"
    :dataIds="dataIds"
  >
    <template v-slot:HeadInfo="slotProps">
      <head-info :compInfo="slotProps.compInfo" :apiName="slotProps.apiName" :dataId="slotProps.dataId"></head-info>
    </template>
    <template v-slot:ServiceKnowledgeObjLinkToServiceFaultCategoryObj="slotProps">
      <linkto-servicefault
        :compInfo="slotProps.compInfo"
        :apiName="slotProps.apiName"
        :dataId="slotProps.dataId"
      ></linkto-servicefault>
    </template>

    <template v-slot:eservice_knowledge_preview="slotProps">
      <knowledge-preview
        :compInfo="slotProps.compInfo"
        :apiName="slotProps.apiName"
        :dataId="slotProps.dataId"
      ></knowledge-preview>
    </template>

    <!-- 知识摘要 -->
    <template v-slot:knowledge_summary="slotProps">
      <knowledge-summary :compInfo="slotProps.compInfo"></knowledge-summary>
    </template>

    <!-- 知识大纲 -->
    <template v-slot:eservice_knowledge_general_program="slotProps">
      <eservice-knowledge-general-program :compInfo="slotProps.compInfo"></eservice-knowledge-general-program>
    </template>

    <!-- 互动 -->
    <template v-slot:knowledge_interactive="slotProps">
      <knowledge-interactive :compInfo="slotProps.compInfo"></knowledge-interactive>
    </template>

    <!-- 知识来源 -->
    <template v-slot:knowledge_sources="slotProps">
      <knowledge-source :compInfo="slotProps.compInfo"></knowledge-source>
    </template>

    <!-- ShareGPT -->
    <template v-slot:knowledge_ShareGPT="slotProps">
      <KnowledgeShareGPT :compInfo="slotProps.compInfo"></KnowledgeShareGPT>
    </template>
    <!-- 知识内容 -->
    <template v-slot:knowledge_content="slotProps">
      <knowledge-content :compInfo="slotProps.compInfo"></knowledge-content>
    </template>
  </faci-detail>
</template>
<script>
import linktoServicefault from './components/linktoServiceFault';
import knowledgePreview from './components/knowledgePreview';
import HeadInfo from './components/headinfo/headinfo';
import KnowledgeSummary from './components/KnowledgeSummary';
import EserviceKnowledgeGeneralProgram from './components/EserviceKnowledgeGeneralProgram';
import KnowledgeInteractive from './components/KnowledgeInteractive';
import KnowledgeAttachment from './components/KnowledgeAttachment';
import KnowledgeSource from './components/KnowledgeSource';
import KnowledgeShareGPT from './components/KnowledgeShareGPT';
import KnowledgeContent from './components/KnowledgeContent';
import Base from '../base/base';
export default {
  extends: Base,
  props: ['apiName', 'dataId', 'dataIds', 'isSlide'],
  _isPaasWraper_: true,
  components: {
    linktoServicefault,
    HeadInfo,
    knowledgePreview,
    KnowledgeSummary,
    EserviceKnowledgeGeneralProgram,
    KnowledgeInteractive,
    KnowledgeAttachment,
    KnowledgeSource,
    KnowledgeShareGPT,
    KnowledgeContent,
  },
  data() {
    return {
      customHooks: {
        beforeParse: this.beforeParse,
      },
    };
  },
  methods: {
    beforeParse(data) {
      console.log('beforeParse called with data:', data);
      const generalInfo = _.findWhere(data.layout.components, {
        api_name: 'knowledge_summary',
      });
      if (generalInfo) {
        generalInfo.no_title_container = true;
      }
      const rfmInfo = _.findWhere(data.layout.components, {
        api_name: 'eservice_knowledge_general_program',
      });
      if (rfmInfo) {
        rfmInfo.no_title_container = true;
      }
      const aiInfo = _.findWhere(data.layout.components, {
        api_name: 'ai_chat_component',
      });
      if (aiInfo) {
        aiInfo.no_title_container = true;
      }
      data.layout.layout_structure.layout[1].columns[1].defaultWidth = 324;
      console.log('afterParse called with data:', data);
      return data;
    },
  },
};
</script>

<style lang="less" scoped>
.faci-detail-change {
  /deep/.fx-object-detail_iframe {
    // width: 1280px;
    // min-width: 1000px;
    // margin: 0 auto;
    width: 100%;
    max-width: 1280px;
    min-width: 1000px;
    margin: 0 auto;
    padding: 0 calc(~'(100% - 1280px) / 2'); // 动态留白（仅当屏幕宽度 ≥1280px 时生效）
    box-sizing: content-box;
    overflow-x: auto;

    // 窄屏时（<1280px）取消动态留白
    @media (max-width: 1280px) {
      padding: 0;
    }
  }
  /deep/ .faci-widget-frame.d-comptitle_container.od_card {
    padding: 24px;
  }
  /deep/.fx-frame-layout_col.od_right.od_right--fold.mini {
    margin-right: 11.8px !important;
    .faci-widget-frame.d-comptitle_container.od_card {
      padding: 8px 0 !important;
    }
  }
}
</style>
