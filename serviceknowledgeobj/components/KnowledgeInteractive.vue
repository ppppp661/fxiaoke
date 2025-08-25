<template>
  <faci-widget-frame mode="wide mini" :mini-max-width="200">
    <div slot="wide">
      <div class="knowledge-interactive-wrapper">
        <div class="knowledge-interactive-expand_collapse_btns" @click="expandCollapse">
          <ExpandCollapseBtn :is-expand="isExpand" />
        </div>
        <div v-show="isExpand" class="knowledge-interactive-content">
          <div class="interactive-btns">
            <!-- 极端情况：class name 不要同时命中 active 和 disabled 状态，active 状态优先级更高 -->
            <div
              class="btn-item"
              :class="{
                active: interactiveStatus.hasHelpful,
                disabled:
                  (interactiveStatus.hasNotHelpful && !interactiveStatus.hasHelpful) ||
                  helpfulLoading ||
                  notHelpfulLoading,
              }"
              @click="handleInteractive('be_helpful')"
            >
              <span class="fx-icon-zan"></span>
              <div class="btn-item-text">
                {{ $t('赞') }}
              </div>
              <div class="btn-item-count">
                {{ interactiveCount.helpful }}
              </div>
              <!-- 因为页面上同时存在点赞、点踩操作，所以需要显示 loading 状态，避免操作冲突 -->
              <i v-if="helpfulLoading" class="el-icon-loading"></i>
            </div>
            <div
              class="btn-item"
              :class="{
                active: interactiveStatus.hasNotHelpful,
                disabled:
                  (interactiveStatus.hasHelpful && !interactiveStatus.hasNotHelpful) ||
                  helpfulLoading ||
                  notHelpfulLoading,
              }"
              @click="handleInteractive('not_helpful')"
            >
              <span class="fx-icon-cai"></span>
              <div class="btn-item-text">
                {{ $t('marketing_taro.pkgs.c_b40c9c') }}
              </div>
              <div class="btn-item-count">
                {{ interactiveCount.notHelpful }}
              </div>
              <i v-if="notHelpfulLoading" class="el-icon-loading"></i>
            </div>
          </div>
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
import ExpandCollapseBtn from './ExpandCollapseBtn';
import { updateHelpfulOrNotHelpfulCount, cancelHelpfulOrNotHelpfulCount, queryKnowledgeRecordDetail } from '../api';
export default {
  name: 'KnowledgeInteractive',
  components: {
    ExpandCollapseBtn,
  },
  props: {
    compInfo: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      isExpand: true, // 是否展开内容，true 展开，false 收起
      detailData: {}, // 「知识记录」对象的详情页数据
      interactiveCount: {
        helpful: 0, // 点赞数
        notHelpful: 0, // 点踩数
      },
      interactiveStatus: {
        hasHelpful: false, // 当前用户是否已点赞
        hasNotHelpful: false, // 当前用户是否已点踩
      },
      helpfulLoading: false, // 点赞按钮的loading状态
      notHelpfulLoading: false, // 点踩按钮的loading状态
      title: '', //组件标题名
    };
  },
  created() {
    this.init();
  },
  methods: {
    init() {
      this.detailData = this.$context.getData() || {};
      this.interactiveCount.helpful = parseInt(this.detailData.be_helpful || 0);
      this.interactiveCount.notHelpful = parseInt(this.detailData.not_helpful || 0);
      this.queryUserInteractiveStatus();
      this.title = this.compInfo.header;
    },
    /**
     * @description 查询当前用户的点赞、点踩状态。如果已经点赞了，则高亮显示。
     */
    queryUserInteractiveStatus() {
      queryKnowledgeRecordDetail(this.detailData._id)
        .then(res => {
          if (res) {
            this.interactiveStatus.hasHelpful = res.currentUserHelpful || false;
            this.interactiveStatus.hasNotHelpful = res.currentUserNotHelpful || false;
          }
        })
        .catch(err => {
          this.$message.error(err);
        })
        .finally(() => {});
    },
    expandCollapse() {
      this.isExpand = !this.isExpand;
    },

    /**
     * @description 处理点赞点踩的主要逻辑
     * @param {string} interactiveType - 交互类型：be_helpful(点赞) 或 not_helpful(点踩)
     */
    handleInteractive(interactiveType) {
      /**
       * 如果已经点赞，则不允许点踩；如果已经点踩，则不允许点赞。
       * 极端情况：如果已经点赞，则允许取消点赞（无论点踩是什么情况）；如果已经点踩，则允许取消点踩（无论点赞是什么情况）。
       */
      if (
        (interactiveType === 'be_helpful' &&
          this.interactiveStatus.hasNotHelpful &&
          !this.interactiveStatus.hasHelpful) ||
        (interactiveType === 'not_helpful' &&
          this.interactiveStatus.hasHelpful &&
          !this.interactiveStatus.hasNotHelpful)
      ) {
        console.error('you are not allowed to operate the opposite interactive'); // 不允许操作相反的互动
        return;
      }

      // 如果已经点赞或点踩，则取消点赞或点踩
      if (
        (interactiveType === 'be_helpful' && this.interactiveStatus.hasHelpful) ||
        (interactiveType === 'not_helpful' && this.interactiveStatus.hasNotHelpful)
      ) {
        return this.handleCancelInteractive(interactiveType);
      }

      // 新增点赞或点踩
      return this.handleAddInteractive(interactiveType);
    },

    /**
     * @description 处理点赞点踩的新增操作
     * @param {string} interactiveType - 交互类型：be_helpful(点赞) 或 not_helpful(点踩)
     * @returns {Promise}
     * 注意：为了避免点赞、点踩的交互冲突，所以不能做成乐观更新（Optimistic Updates）策略。需要等接口请求完成后，再更新UI状态。
     */
    handleAddInteractive(interactiveType) {
      if (interactiveType === 'be_helpful') {
        this.helpfulLoading = true;
      } else if (interactiveType === 'not_helpful') {
        this.notHelpfulLoading = true;
      }

      // 发起请求
      return updateHelpfulOrNotHelpfulCount(interactiveType, this.detailData._id)
        .then(() => {
          // 请求成功后，再更新UI
          if (interactiveType === 'be_helpful') {
            this.interactiveCount.helpful += 1;
            this.interactiveStatus.hasHelpful = true;
          } else if (interactiveType === 'not_helpful') {
            this.interactiveCount.notHelpful += 1;
            this.interactiveStatus.hasNotHelpful = true;
          }
        })
        .catch(err => {
          this.$message.error(err);
        })
        .finally(() => {
          if (interactiveType === 'be_helpful') {
            this.helpfulLoading = false;
          } else if (interactiveType === 'not_helpful') {
            this.notHelpfulLoading = false;
          }
        });
    },
    /**
     * @description 处理点赞点踩的取消操作
     * @param {string} interactiveType - 交互类型：be_helpful(点赞) 或 not_helpful(点踩)
     * @returns {Promise}
     */
    handleCancelInteractive(interactiveType) {
      if (interactiveType === 'be_helpful') {
        this.helpfulLoading = true;
      } else if (interactiveType === 'not_helpful') {
        this.notHelpfulLoading = true;
      }

      // 发起请求
      return cancelHelpfulOrNotHelpfulCount(interactiveType, this.detailData._id)
        .then(() => {
          // 请求成功后，再更新UI
          if (interactiveType === 'be_helpful') {
            this.interactiveCount.helpful -= 1;
            this.interactiveStatus.hasHelpful = false;
          } else if (interactiveType === 'not_helpful') {
            this.interactiveCount.notHelpful -= 1;
            this.interactiveStatus.hasNotHelpful = false;
          }
        })
        .catch(err => {
          this.$message.error(err);
        })
        .finally(() => {
          if (interactiveType === 'be_helpful') {
            this.helpfulLoading = false;
          } else if (interactiveType === 'not_helpful') {
            this.notHelpfulLoading = false;
          }
        });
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
.knowledge-interactive-wrapper {
  position: relative;
  .knowledge-interactive-expand_collapse_btns {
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
  .knowledge-interactive-content {
    font-size: 14px;
    color: #000000;

    .interactive-btns {
      margin-bottom: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;

      .btn-item {
        width: 93px;
        height: 36px;
        box-sizing: border-box;
        border: 1px solid #e5e6eb;
        border-radius: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        position: relative;

        &.disabled {
          cursor: not-allowed;
          opacity: 0.5;
          border-color: #e5e6eb;

          .fx-icon-zan::before,
          .fx-icon-cai::before,
          .btn-item-text,
          .btn-item-count {
            color: #000000;
          }
        }

        &.active {
          border-color: #ff8000;

          .fx-icon-zan::before,
          .fx-icon-cai::before,
          .btn-item-text,
          .btn-item-count {
            color: #ff8000;
          }
        }

        .fx-icon-zan {
          margin-right: 4px;
          font-size: 16px;

          &::before {
            color: #000000;
          }
        }

        .fx-icon-cai {
          margin-right: 4px;
          font-size: 16px;

          &::before {
            color: #000000;
          }
        }

        .btn-item-text {
          font-size: 16px;
          color: #000000;
        }

        .btn-item-count {
          font-size: 16px;
          color: #000000;
          margin-left: 6px;
        }

        .el-icon-loading {
          position: absolute;
          right: 8px;
          font-size: 14px;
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
</style>
