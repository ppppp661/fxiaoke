<!--<script>
export default {
  props: ['compInfo', 'apiName', 'dataId'],
  data() {
    return {
      detailData: this.$context.getData(),
      fields: this.$context.getDescribe().fields,
    };
  },
  methods: {
    handlePreviewKnowledge: function () {
      const data = this.data;
      const ea = (FS.getAccount() || { ea: '' }).ea;
      const url = `${origin}/proj/page/doc?ea=${ea}&id=${data._id}`;
      window.open(url, '_blank');
      // window.open(
      //   `${origin}/eservice/support/connect?resourceUrl=ec-eservice-crm&_hash=knowledgelib/detail&id=${data._id}&fetchOrganization=0`,
      //   '_blank'
      // );
    },

    /**
     * 对应接口下发的业务按钮，actionCode: AddToKnowledge
     */
    handleAddToKnowledge: function (params) {
      console.log('handleAddToKnowledge', params);
      let data = this.$context.getData() || {};
      // 传给组件的参数
      CRM.api.addToKnowledge({
        id: data._id,
        objectApiName: 'ServiceKnowledgeObj'
      });
    },
  },
};
</script>
 -->
<template>
  <div class="out-content">
    <div class="headinfo">
      <div class="headinfo-content">
        <div class="title-line">
          <div class="title">
            <div class="tag-container">
              <span class="tag-text">{{ $t('mfg-ai.knowledge.ai_knowledge') }}</span>
            </div>
            <!-- 标题要支持多语 -->
            <div class="title-txt">{{ title }}</div>
          </div>
          <div class="button-list">
            <div class="add" @click="handleAddToKnowledge" v-if="showAdd">
              <span class="newUrl" v-if="isNewUrl">
                <span class="fx-icon-obj-app175 icon"></span>
                {{ addLabel }}
              </span>
              <span class="fx-icon-obj-app9 icon" :title="addLabel" v-else></span>
            </div>
            <div class="edit" @click="handleServiceKnowledgeEdit" v-if="showEdit">
              <span class="newUrl" v-if="isNewUrl">
                <span class="fx-icon-bianji icon"></span>
                {{ editLabel }}
              </span>
              <span class="fx-icon-comment icon" :title="editLabel" v-else></span>
            </div>

            <div class="share" @click="handleServiceKnowledgeShare" v-if="showShare">
              <span class="newUrl" v-if="isNewUrl">
                <span class="fx-icon-fenxiang icon"></span>
                {{ shareLabel }}
              </span>
              <span class="fx-icon-fenxiang icon" :title="shareLabel" v-else></span>
            </div>
            <div class="close" @click="handleClose" v-if="!isNewUrl">
              <span class="fx-icon-close icon" :title="$t('mfg-ai.knowledge.close')"></span>
              <!-- 关闭 -->
            </div>
          </div>
        </div>
        <div class="detail-list">
          <span class="author">{{ fields.author.label }}:{{ author }}</span> <span class="fx-icon-list-1"></span>
          <span class="createTime">{{ fields.create_time.label }}:{{ createTime }}</span
          ><span class="fx-icon-list-1"></span>
          <span class="readCount">{{ fields.read_count.label }}:{{ readCount }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HeadInfo',
  props: ['compInfo', 'apiName', 'dataId'],
  data() {
    return {
      detailData: {},
      fields: {},
      createTime: '',
      author: '--',
      readCount: 0,
      id: '',
      buttonsList: [],
      showEdit: false,
      showShare: false,
      editLabel: '',
      shareLabel: '',
      isNewUrl: false,
      title: '', // 标题要支持多语
    };
  },

  created() {
    this.init();
    console.log('detailData:', JSON.stringify(this.detailData));
    console.log(this.createTime);
  },
  mounted() {},
  methods: {
    init() {
      this.detailData = this.$context.getData();
      this.fields = this.$context.getDescribe().fields;
      this.buttonsList = (this.$context.getComponents().head_info.buttons || []).map(item => ({
        api_name: item.api_name,
        label: item.label,
      }));
      this.createTime = CRM.util.formatTime(this.detailData.create_time);
      this.author = this.detailData.author || '--';
      this.readCount = this.detailData.read_count || '--';
      this.id = this.detailData._id || '';
      const hash = window.location.hash; // 或直接使用 url 变量
      this.isNewUrl = hash.split('/').pop() === this.id;
      const editButton = this.buttonsList.find(button => button.api_name === 'Edit_button_default');
      const shareButton = this.buttonsList.find(button => button.api_name === 'ServiceKnowledgeShare_button_default');
      const addButton = this.buttonsList.find(button => button.api_name === 'AddToKnowledge_button_default');
      this.showEdit = !!editButton;
      this.showShare = !!shareButton;
      this.showAdd = !!addButton;
      this.editLabel = editButton ? editButton.label : '';
      this.shareLabel = shareButton ? shareButton.label : '';
      this.addLabel = addButton ? addButton.label : '';

      // 标题要支持多语
      const lang = Fx.userLanguage;
      this.title = this.detailData.title__lang[lang] || this.detailData.title || '---';
    },
    handleServiceKnowledgeShare: function () {
      const ea = (FS.getAccount() || { ea: '' }).ea;
      const url = `${location.origin}/eservice/knowledge/share?fsEa=${ea}&id=${this.id}`;
      try {
        navigator.clipboard.writeText(url);
        FS.crmUtil.remind($t('eservice.prompt.copy.successful'));
      } catch (e) {
        FS.crmUtil.remind(3, $t('复制失败'));
      }
    },
    handleServiceKnowledgeEdit: function () {
      CRM.api.edit({
        apiname: 'ServiceKnowledgeObj',
        dataId: this.id,
        id: this.id,
        success: (type, res) => {
          if (res && res.__isComplete) {
            console.log('OK!');
          }
        },
      });
    },
    handleAddToKnowledge: function (params) {
      console.log('handleAddToKnowledge', params);
      // 传给组件的参数
      CRM.api.addToKnowledge({
        id: this.id,
        dataId: this.id,
        objectApiName: 'ServiceKnowledgeObj',
      });
    },

    /**
     * 处理关闭按钮点击事件
     */
    handleClose: function () {
      this.$context.emit('root.hide');
    },
  },
};
</script>

<style lang="less" scoped>
.out-content {
  display: flex;
  width: 100%;
  justify-content: center;
}
.headinfo {
  background-image: url('https://a9.fspage.com/FSR/weex/mfg-ai/knowledge/headInfo-background.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  width: 95.6%;
  background-color: white;
  margin-bottom: 10px;
  display: flex;
  border-radius: 0 0px 8px 8px;
  align-items: center;
  min-width: 0;
  padding: 24px;
  .headinfo-content {
    width: 100%;
    height: 50px;

    .title-line {
      height: 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 4px;
      .title {
        display: flex;
        align-items: center;
        min-width: 0;
        flex-grow: 1;
      }
      .title-icon {
        display: inline-block;
        margin-right: 8px;
      }
      .title-txt {
        min-width: 0;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        font-size: 18px;
        font-weight: 700;
        line-height: 28px;
        color: #181c25;
        display: inline-block;
        margin-left: 8px;
        flex-grow: 1;
      }
      .button-list {
        color: #181c25;
        flex-shrink: 0;
        display: flex;
        justify-content: center;
        align-items: center;
        div {
          cursor: pointer;
          margin-left: 10px;
          margin-right: 10px;
          text-align: center;
          .icon::before {
            color: #181c25;
          }
        }
      }
    }
    .detail-list {
      font-size: 13px;
      line-height: 18px;
      color: #343841;
    }
  }
}
/* 基础标签容器（透明背景 + 精准边距 + 渐变边框） */
/* 基础标签容器（含边框） */
.tag-container {
  box-sizing: border-box;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 7px 7px;
  gap: 10px;

  height: 20px;
  border-radius: 8px;
  flex: none;
  order: 0;
  flex-grow: 0;

  /* 边框样式（需根据设计补充参数） */

  background: linear-gradient(white, white) padding-box,
    radial-gradient(110% 110% at 16.75% 100%, #0099ff 0%, #a033ff 60%, #ff5280 90%, #ff7061 100%) border-box;
  border: 1px solid transparent;
}

/* 文字渐变效果 */
.tag-text {
  height: 28px;
  font-family: 'Source Han Sans CN', sans-serif;
  font-style: normal;
  font-weight: 400;
  font-size: 12px;
  line-height: 28px;
  display: flex;
  align-items: center;
  text-align: center;
  background: radial-gradient(110% 110% at 16.75% 100%, #0099ff 0%, #a033ff 60%, #ff5280 90%, #ff7061 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-fill-color: transparent;
  flex: none;
  order: 0;
  flex-grow: 0;
}
</style>
