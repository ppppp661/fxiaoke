<template>
  <faci-widget-frame mode="wide mini" :mini-max-width="200">
    <div slot="wide">
      <div class="knowledge-source-wrapper">
        <!-- <div class="knowledge-source-expand_collapse_btns" @click="expandCollapse"> -->
        <!-- 知识来源为 分享 或者 知识文章 时，这里不展示文案，因为下面的 feed-share-label 处已经展示了 -->
        <!-- <div
            class="source-type"
            v-if="sourceType === 'TrainingAssistant' || sourceType === 'NetworkDisk' || sourceType === 'CrmObject'"
          >
            {{ SOURCE_TYPE_NICKNAME_MAP[sourceType] }}
          </div> -->
        <!-- <ExpandCollapseBtn :is-expand="isExpand" />
        </div> -->
        <div class="knowledge-source-content">
          <div v-if="sourceType === 'Feed_BlogObj'" class="feed-info" @click="openFeedDetail">
            <div class="feed-user-info">
              <img class="feed-user-avatar" :src="feedInfo.avatar" alt="" />
              <div class="feed-user-txt-info">
                <div class="feed-name">
                  <span class="feed-nickname">{{ feedInfo.nickname }}</span>
                  <span class="feed-department">{{ feedInfo.department }}</span>
                </div>
                <div class="publish-time">
                  {{ feedInfo.publishTime }}
                </div>
              </div>
            </div>
            <div class="feed-content">
              <div class="feed-content-text" :title="feedInfo.content">{{ feedInfo.content }}</div>
            </div>
          </div>

          <!-- 来源2：培训助手 -->
          <div v-else-if="sourceType === 'TrainingAssistant'" @click="openTrainingAssistant" style="cursor: pointer">
            <div class="knowledge-source-assistant-content">
              <img
                class="knowledge-source-assistant-content-icon"
                src="https://a9.fspage.com/FSR/weex/mfg-ai/knowledge/training-assistant-icon.svg"
                alt=""
              />
              <div class="knowledge-source-txt">
                <div class="knowledge-source-assistant-title" :title="detailData.title">{{ detailData.title }}</div>
                <div
                  class="knowledge-source-assistant-content-text"
                  :title="detailData.summary || $t('mfg-ai.knowledge.course_introduction_is_empty')"
                >
                  {{ detailData.summary || $t('mfg-ai.knowledge.course_introduction_is_empty') }}
                </div>
              </div>
            </div>
          </div>
          <!-- 来源3：网盘 -->
          <div v-else-if="sourceType === 'NetworkDisk'" class="network">
            <div class="networkdist-path">
              <span class="path-item">
                <span class="fx-icon-netdisk"></span>
                <span class="name">{{ SOURCE_TYPE_NICKNAME_MAP.NetworkDisk }}</span>
                <span class="fx-icon-arrow-right"></span>
              </span>
              <span
                class="path-item"
                v-for="pathitem in categoryPath"
                :key="pathitem.id"
                @click="handleGoToDisk(pathitem.id)"
              >
                <span class="fx-icon-fold2"></span>
                <span class="name">{{ pathitem.name }}</span>
                <span class="fx-icon-arrow-right"></span>
              </span>
            </div>
            <div
              class="knowledge-source-attachment-wrapper"
              v-for="attachment in allAttachments"
              :key="attachment.path"
              @click="openNetworkDisk"
            >
              <div :class="[`${attachment.iconClass}`, 'knowledge-source-attachment-icon']"></div>
              <div class="knowledge-source-attachment-name" :title="attachment.filename">
                {{ attachment.filename }}
              </div>
            </div>
          </div>
          <!-- 来源4：业务对象 -->
          <div v-else-if="sourceType === 'CrmObject'">
            <div
              class="item-object"
              v-for="obj in detailData.related_object_data"
              :key="obj.id"
              @click="openObjectDetail(obj.describe_api_name, obj.id)"
            >
              <div class="item-object-display-name">
                <span class="fx-icon-obj-app2"></span>
                <span class="item-object-display-name-txt" :title="obj.describe_display_name">{{
                  obj.describe_display_name
                }}</span>
              </div>
              <div class="item-object-name" :title="obj.name">{{ obj.name }}</div>
            </div>
          </div>
          <!-- 来源5：知识文章。属于特殊的业务对象。意思是，把 知识文章  单独从 业务对象里 拎出来展示 -->
          <div v-else-if="sourceType === 'KnowledgeArticleObj'">
            <div
              class="item-object"
              v-for="obj in detailData.related_object_data"
              :key="obj.id"
              @click="openObjectDetail(obj.describe_api_name, obj.id)"
            >
              <div class="item-object-display-name">
                <span class="fx-icon-obj-app290"></span>
                <span class="item-object-display-name-txt" :title="obj.describe_display_name">
                  {{ obj.describe_display_name }}
                </span>
              </div>
              <div class="item-object-name" :title="obj.name">{{ obj.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 这个组件目前不能放到右边去，所以没法收起，不需要开发 mini 那么快 -->
    <div slot="mini" class="knowledge-general-program-mini-wrapper" @click="expandComp">
      <div class="mini-item">
        <div class="mini-icon" :title="title"><span class="fx-icon-obj-app195"></span></div>
      </div>
    </div>
  </faci-widget-frame>
</template>

<script>
import ExpandCollapseBtn from './ExpandCollapseBtn.vue';
import { KNOWLEDGE_SOURCES_MAP } from '../constants';
import { getSourceContent } from '../api';
export default {
  name: 'KnowledgeSource',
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
      bindField: 'source', // 该组件内容所使用的字段
      sourceType: '', // 知识来源
      // 知识内容组件中的数据来源
      SOURCE_TYPE_NICKNAME_MAP: {
        Feed_BlogObj: $t('mfg-ai.knowledge.feed_blog_obj'), // Feed流。中文是 分享，英文是 Post
        TrainingAssistant: $t('mfg-ai.knowledge.training_assistant'), // 培训助手
        NetworkDisk: $t('mfg-ai.knowledge.network_disk'), // 网盘
        CrmObject: $t('mfg-ai.knowledge.crm_object'), // CRM对象
        KnowledgeArticleObj: $t('mfg-ai.knowledge.knowledge_article_obj'), // 知识文章
        other: $t('mfg-ai.knowledge.other'), // 其他
      },
      allAttachments: [], // 所有附件
      // 来源为 feed 时的数据
      feedInfo: {
        id: '', // 帖子id
        avatar: '', // 头像
        nickname: '', // 昵称
        department: '', // 部门
        publishTime: '', // 发帖时间
        content: '', // 帖子内容
      },
      categoryPath: [],
      title: '', //组件标题
    };
  },
  created() {
    this.init();
    this.bindField = this.compInfo?.bindField || this.bindField;
    this.title = this.compInfo.header;
    console.log(this.detailData);
  },
  methods: {
    init() {
      this.detailData = this.$context.getData() || {};
      this.sourceType = this.detailData.integration_source || '';
      this.categoryPath = this.detailData.category_path ? [...this.detailData.category_path].reverse() : [];
      if (this.sourceType === 'Feed_BlogObj') {
        this.getFeedInfo();
      } else if (this.sourceType === 'NetworkDisk') {
        // 来源是网盘时，就展示附件内容
        ['material_message', 'large_attachment'].forEach(field => {
          this.allAttachments.push(...(this.detailData[field] || []));
        });
        this.allAttachments.forEach(attachment => {
          attachment.iconClass = CRM.util.getFileIco(attachment.filename);
        });
      }
    },
    handleGoToDisk(id) {
      const url = `${origin}/proj/page/doc?ea=${ea}&id=${data._id}`;
      window.open(url, '_blank');
      // window.open(
      //   `${origin}/eservice/support/connect?resourceUrl=ec-eservice-crm&_hash=knowledgelib/detail&id=${data._id}&fetchOrganization=0`,
      //   '_blank'
      // );
    },
    expandCollapse() {
      this.isExpand = !this.isExpand;
    },
    expandComp() {
      // 展开组件
      this.$context.emit('root.layout', true);
      this.$context.emit('root.scrollTo', this.$el);
    },
    getFeedInfo() {
      getSourceContent({
        _id: this.detailData._id,
        integration_source: this.sourceType,
        integration_data_id: this.detailData.integration_data_id,
      })
        .then(res => {
          Object.assign(this.feedInfo, {
            id: res.id,
            department: res.department,
            // content: res.blogContent,
            content: res?.blogContent.split('\n\n').slice(0, 3).join('\n\n') + '...',
            publishTime: CRM.util.getDateSummaryDesc(res.createTime, new Date().getTime(), 1),
          });
          return res.userId;
          // 获取用户信息
        })
        .then(userId => {
          const userInfo = CRM.util.getEmployeeById(userId);
          Object.assign(this.feedInfo, {
            avatar: userInfo.avatar || 'https://a9.fspage.com/FSR/weex/avatar/ava_ui/images/employee_default.png',
            nickname: userInfo.name,
          });
        });
    },

    /**
     * @description 调底层API，打开 feed 详情。打开的过程中，会传 dataId，调 FHH/EM1HFEED/FsFeed/getFeedByObjectId 接口，拿 feed 流数据。
     *
     * url 参数必须要传，否则走的是 /FHH/EM1HFEED/Feeds/getFeedByFeedId 接口，导致拿不到数据。
     * apiName 必须要传，否则调 getFeedByObjectId 接口时，会导致请求参数中缺少 apiName 参数。
     */
    openFeedDetail() {
      FS.MEDIATOR.trigger('fs.feed2019.slide', {
        url: 'FsFeed/getFeedByObjectId',

        data: {
          apiName: 'BlogObj',
          dataId: this.feedInfo.id,
        },
        options: {
          zIndex: CRM.util.getzIndex(),
        },
      });
    },

    // 打开培训助手
    openTrainingAssistant() {
      window.open(this.detailData.source_url, '_blank');
    },
    // 打开网盘
    openNetworkDisk() {
      window.open(this.detailData.source_url, '_blank');
    },
    // 打开 CRM 对象的详情页
    openObjectDetail(objname, _id) {
      CRM.api.show_crm_detail({
        apiName: objname,
        id: _id,
      });
    },
  },
};
</script>

<style lang="less" scoped>
.knowledge-source-wrapper {
  position: relative;
  width: 100%;
  .knowledge-source-expand_collapse_btns {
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

    .source-type {
      min-width: 100px;
      text-align: right;
      position: absolute;
      right: 24px;
      font-size: 12px;
      color: #91959e;
    }
  }
  .knowledge-source-content {
    margin-bottom: 4px;
    font-size: 14px;
    color: #000000;

    .network {
      .networkdist-path {
        line-height: 18px;
        width: 100%;
        display: flex; /* 横向排列 */
        flex-wrap: wrap;
        margin-bottom: 10px;
        overflow: hidden;
        .path-item {
          margin-right: 7px;
          height: 18px;
          line-height: 18px;
          display: flex;
          align-items: center;
          .name {
            font-size: 12px;
            margin-right: 5px;
          }
          .fx-icon-arrow-right {
            color: #c1c5ce;
            font-size: 8px;
          }
          .fx-icon-fold2 {
            font-size: 14px;
            margin-right: 5px;
          }
          .fx-icon-netdisk {
            font-size: 14px;
            margin-right: 5px;
          }
        }
      }
    }

    .feed-info {
      cursor: pointer;
      .feed-user-info {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
        width: 100%;
        position: relative;
        line-height: 18px;
        .feed-user-avatar {
          width: 24px;
          height: 24px;
          border-radius: 5px;
          margin-right: 8px;
        }
        .feed-user-txt-info {
          font-size: 12px;
          width: 100%;
          display: flex;
          justify-content: space-between;
          .feed-name {
            .feed-nickname {
              color: #181c25;
              // margin-right: 8px;
              font-weight: 500;
            }
            .feed-department {
              color: #91959e;
            }
          }
          .publish-time {
            color: #91959e;
          }
        }
      }

      .feed-content {
        .feed-content-text {
          font-size: 12px;
          color: #0c6cff;
          line-height: 18px;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }

    .knowledge-source-assistant-content {
      display: flex;
      min-width: 0;
    }
    .knowledge-source-txt {
      overflow: hidden;
    }
    .knowledge-source-assistant-content-icon {
      width: 54px;
      height: 54px;
      background: url('https://a9.fspage.com/FSR/weex/avatar/ava_ui/images/training-assistant-icon.png') no-repeat
        center center;
      background-size: 100% 100%;
      margin-right: 10px;
      border-radius: 2px;
    }
    .knowledge-source-assistant-title {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      font-size: 13px;
      color: #181c25;
      max-width: 100%; /* 限制最大宽度 */
      min-width: 0; /* 修复 Flex 子项溢出 */
    }
    .knowledge-source-assistant-content-text {
      flex: 1;
      min-width: 0;
      font-size: 12px;
      line-height: 18px;
      color: #91959e;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .knowledge-source-attachment-wrapper {
      cursor: pointer;
      margin-bottom: 10px;
      align-items: center;
      display: flex;
      .knowledge-source-attachment-icon {
        font-size: 14px;
        margin-right: 5px;
        flex-shrink: 0;
      }

      .knowledge-source-attachment-name {
        height: 20px;
        line-height: 20px;
        font-size: 12px;
        color: #0c6cff;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
        max-width: 90%;
      }
    }
    .knowledge-source-attachment-wrapper:last-child {
      margin-bottom: 0;
    }

    .item-object {
      display: flex;
      align-items: center;
      height: 15px;
      font-size: 13px;
      cursor: pointer;
      line-height: 18px;
      .item-object-display-name {
        display: flex;
        align-items: center;
        color: #545861;
        margin-right: 16px;
        .item-object-display-name-txt {
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 109px;
        }
        .fx-icon-obj-app2 {
          display: block;
          margin-right: 5px;
        }
        .fx-icon-obj-app290 {
          display: block;
          margin-right: 4px;
          width: 14px;
          height: 14px;
        }
      }

      .item-object-name {
        cursor: pointer;
        color: var(--color-info06);
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 1;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }
}

.knowledge-general-program-mini-wrapper {
  cursor: pointer;
  width: 100%;
  display: flex;
  .mini-item {
    color: #181c25;
    justify-content: center;
    align-content: center;
    width: 100%;
    .fx-icon-obj-app195::before {
      color: #181c25;
      font-size: 16px;
    }
    .fx-icon-obj-app195 {
      display: block;
      text-align: center;
    }
    .mini-title {
      // font-size: 9px;
      // width: 90%;
      // text-align: center;
      // overflow: hidden;
      // white-space: nowrap;
      // text-overflow: ellipsis;
      display: none; /* 默认隐藏 */
      position: absolute;
      top: 100%; /* 文字显示在图标下方 */
      left: 50%;
      transform: translateX(-20%);
      background: #fff;
      border: #181c25 1px solid;
      color: #181c25;
      padding: 4px 5px;
      font-size: 12px;
      left: 100%;
      text-align: center;
      white-space: nowrap;
    }
    .mini-icon:hover + .mini-title {
      display: block;
    }
  }
}
</style>
