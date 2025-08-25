<template>
  <div class="container" v-if="allpdfdatas.length > 0">
    <!-- 左侧筛选区域 -->
    <div class="left-panel">
      <!-- 时间选择下拉框 -->
      <fx-select
        v-model="selectedTimeRange"
        placeholder="请选择时间范围"
        class="time-select"
        size="small"
        :options="timeRangeOptions"
        @change="handleSelect"
      >
      </fx-select>

      <!-- 筛选选项列表 -->
      <div class="filter-list">
        <div
          v-for="item in filtereddatas"
          :key="item.path"
          :class="['filter-item', { active: selectedItemId === item.path }]"
          @click="selectItem(item)"
        >
          <div class="item-title">{{ item.Emonth }} {{ item.year }}</div>
          <div class="item-date">Creation Date: {{ item.day }}/{{ item.month }}/{{ item.year }}</div>
        </div>
      </div>
    </div>

    <!-- 右侧内容展示区域 -->
    <div class="right-panel">
      <PDFViewer :pdfUrl="selectedPDF" :full="full" :titleName="titleName"></PDFViewer>
    </div>
  </div>
  <div
    v-else
    class="container"
    style="display: flex; align-items: center; justify-content: center; color: rgba(145, 149, 158, 1)"
  >
    No Data
  </div>
</template>

<script>
import { getPDFList } from './api';
import { filterDataByTime, extractDateFromTimestamp } from './utils';
import PDFViewer from './pdf_viewer.vue';
export default {
  components: {
    PDFViewer,
  },
  data() {
    return {
      detailData: {},
      selectedTimeRange: 'Past 12 months',
      selectedItemId: null,
      selectedItem: null,
      // 时间范围选项
      timeRangeOptions: [
        { value: 'Past 12 months', label: 'Past 12 months' },
        { value: 2025, label: '2025' },
        { value: 2024, label: '2024' },
        { value: 2023, label: '2023' },
      ],
      selectedPDF: '',
      full: '',
      titleName: '',
      allpdfdatas: [],
      filtereddatas: [],
    };
  },

  methods: {
    async init() {
      this.detailData = this.$context.getData() || {};
      console.log('detailData', this.detailData._id);
      //获得初始数据->提取所需字段->过滤掉非pdf数据->根据生成时间排序
      this.allpdfdatas = (await getPDFList(this.detailData._id))
        .map(item => {
          console.log(item);
          const attachment__c = item.attachment__c[0];
          console.log(attachment__c);
          console.log(attachment__c.create_time);
          if (attachment__c && attachment__c.create_time) {
            const dataInfo = extractDateFromTimestamp(item.generate_date__c);
            return {
              ...attachment__c,
              generate_date__c: item.generate_date__c,
              year: dataInfo.year,
              month: dataInfo.month,
              day: dataInfo.day,
              Emonth: dataInfo.Emonth,
            };
          }
          return attachment__c;
        })
        .filter(item => item.ext === 'pdf')
        .sort((a, b) => {
          return b.generate_date__c - a.generate_date__c;
        });
      console.log('pdfdatas', this.allpdfdatas);
      this.filtereddatas = filterDataByTime(this.allpdfdatas, this.selectedTimeRange).sort((a, b) => {
        return b.generate_date__c - a.generate_date__c;
      });
      console.log('filtereddatas', this.filtereddatas);
      if (this.filtereddatas.length > 0) {
        this.selectItem(this.filtereddatas[0]);
      }
    },
    selectItem(item) {
      this.selectedItemId = item.path;
      this.selectedItem = item;
      this.titleName = item.filename;
      this.full = item.path.endsWith('.pdf')
        ? `https://www.fxiaoke.com/FilePreview/DoPreview/${item.path}`
        : `https://www.fxiaoke.com/FilePreview/DoPreview/${item.path}.pdf`;
      this.selectedPDF = `https://www.fxiaoke.com/FSC/EM/File/DownloadByPath?path=${item.path}&name=${item.filename}`; //当前选中的pdf地址
      console.log('selectedPDF', this.selectedPDF);
    },
    handleSelect() {
      this.filtereddatas = filterDataByTime(this.allpdfdatas, this.selectedTimeRange)
        .filter(item => item.ext === 'pdf')
        .sort((a, b) => {
          return b.generate_date__c - a.generate_date__c;
        });
    },
  },

  created() {
    this.init();
  },
  mounted() {
    // 默认选中第一个项目
  },
};
</script>

<style lang="less" scoped>
.container {
  display: flex;
  height: 100vh;

  .left-panel {
    width: 300px;
    margin-right: 10px;
    overflow-y: auto;

    .time-select {
      width: 100%;
      height: 28px;
      margin-bottom: 8px;
    }

    .filter-list {
      .filter-item {
        padding: 8px;
        border-radius: 8px;
        cursor: pointer;
        transition: background-color 0.3s;

        &:hover {
          background-color: rgba(255, 255, 255, 0.1);
        }

        &.active {
          background-color: rgba(255, 247, 231, 1);

          .item-title {
            color: rgba(255, 128, 0, 1);
          }
          .item-date {
            color: rgba(255, 128, 0, 1);
          }
        }

        .item-title {
          font-weight: bold;
          font-size: 14px;
          color: #333;
        }

        .item-date {
          font-size: 12px;
          color: #666;
        }
      }
    }
  }

  .right-panel {
    flex: 1;

    background-color: #fff;
    overflow-y: auto;
    box-sizing: border-box;
  }
}
</style>
