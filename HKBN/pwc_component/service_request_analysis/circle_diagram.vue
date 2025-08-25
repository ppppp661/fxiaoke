<template>
  <div class="out-container" v-if="showallData.length > 0">
    <div class="left-container">
      <div class="echartarea"></div>
    </div>
    <div class="right-container">
      <div class="table-title">{{ selectTitle }}({{ selectDataList ? selectDataList.length : 0 }})</div>
      <fx-scrollbar class="fx-scrollbar" :is-vertical="false">
        <div class="table-container" style="width: 2000px; height: 540px">
          <fx-table fit :data="selectDataList" style="width: 100%">
            <fx-table-column prop="name" label="Main Attribute" width="180">
              <template slot-scope="scope">
                <span @click="handleNameClick(scope.row)" style="cursor: pointer; color: rgba(12, 108, 255, 1)">
                  {{ scope.row.name }}
                </span>
              </template>
            </fx-table-column>
            <fx-table-column prop="appointment_processing_time" label="Account Appointment Handling Time" width="180">
            </fx-table-column>
            <fx-table-column prop="service_request_status" label="Service Request Status"> </fx-table-column>
            <fx-table-column prop="subject" label="Subject"> </fx-table-column>
            <fx-table-column prop="contact_tel" label="Contact Phone"> </fx-table-column>
          </fx-table>
        </div>
      </fx-scrollbar>
      <v-else> </v-else>
    </div>
  </div>
  <div
    v-else
    class="out-container"
    style="display: flex; align-items: center; justify-content: center; color: rgba(145, 149, 158, 1)"
  >
    No Data
  </div>
</template>

<script>
let scopeEcharts = null;
import { groupByProperty, convertToChartData } from './utils';
import { getRequestsList } from './api';
export default {
  name: 'opportunitySummary',
  data() {
    return {
      showallData: [], //全部数据
      alldataList: [], //分组后的数组[[..],[..]]
      selectDataList: [], //当前选中环状图的数据项
      selectTitle: 'All', //表格Title 默认为All
      circledata: [], //环形图数据
      myChart: null,
      size: 'small',
      selectedIndex: -1, // 记录选中的扇形索引
      detailData:{}
    };
  },
  watch: {
    circledata: {
      handler(newData) {
        if (newData && newData.length > 0 && this.myChart) {
          this.initChart();
        }
      },
      deep: true,
    },
  },
  created() {
    this.init();
  },
  mounted() {
    window.scrollbar = this;
    const initEcharts = () => {
      //引入echarts包，初始化
      if (this.circledata && this.circledata.length > 0) {
        FxUI.libs.require('echartsV2').then(echarts => {
          scopeEcharts = echarts;
          this.myChart = scopeEcharts.init(document.querySelector('.echartarea'));
          this.initChart();
        });
      } else {
        // 如果数据还没准备好，等待一段时间后重试
        this.$nextTick(() => {
          setTimeout(initEcharts, 100);
        });
      }
    };
    initEcharts();
  },
  beforeDestroy() {
    //销毁Echarts
    if (this.myChart) {
      this.myChart.dispose();
    }
  },
  methods: {
    async init() {
      this.detailData = this.$context.getData() || {};
      //获取全部数据，对象描述
      const originAlldataList = await getRequestsList(this.detailData._id);
      const Describe = await FxUI.objectApi.fetch_describe('ServiceRequestObj');
      const fields = Describe.objectDescribe.fields;
      this.showallData = originAlldataList;
      //数据分组，即初始化表格数据内容
      this.alldataList = groupByProperty(originAlldataList, 'SR_Type__c');
      //初始化环装图数据
      this.circledata = Object.keys(this.alldataList).map(key => ({
        name: fields['SR_Type__c'].options.find(item => item.value === key)?.label,
        value: this.alldataList[key].length,
        fields_name: key,
      }));
      this.selectDataList = this.showallData;
    },
    //初始化饼状图
    initChart() {
      const total = this.circledata.reduce((sum, item) => sum + item.value, 0);
      //Echarts相关配置
      const option = {
        title: {
          text: `Total: ${total} Requests`,
          left: 'left',
          top: 10,
          textStyle: {
            fontSize: 14,
            fontWeight: 'bold',
          },
        },
        tooltip: {
          trigger: 'item',
          formatter: function (params) {
            return (
              params.marker + params.name + ' <b>' + params.value.toLocaleString() + '(' + params.percent + '%)</b>'
            );
          },
          textStyle: {
            fontSize: 12,
            lineHeight: 16,
          },
          padding: [4, 8],
        },
        legend: {
          orient: 'vertical',
          left: 'left',
          top: '7%',
          selectedMode: false,
        },
        series: [
          {
            name: 'Access From',
            type: 'pie',
            radius: ['40%', '70%'],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: 'center',
            },
            emphasis: {
              scale: true,
              scaleSize: 10,
              label: {
                show: false,
                fontSize: 20,
                fontWeight: 'bold',
              },
            },
            select: {
              scale: true,
              scaleSize: 10,
              label: {
                show: true, // 点击时显示标签
                fontSize: 20,
                fontWeight: 'bold',
              },
            },

            selectedMode: 'single',
            selectedOffset: 0,

            labelLine: {
              show: false,
            },
            data: this.circledata,
          },
        ],
      };
      this.myChart.setOption(option);
      this.myChart.on('click', params => {
        this.handlePieClick(params);
      });
    },
    //点击表格想第一列唤醒SR详情页
    handleNameClick(row) {
      FxUI.objectUIAction.viewObject('ServiceRequestObj', row._id);
    },
    handlePieClick(params) {
      const dataIndex = params.dataIndex;
      // 如果点击的是已选中的扇形，则取消选中，表格数据变更成展示全部数据
      if (this.selectedIndex === dataIndex) {
        this.selectTitle = 'All';
        this.selectedIndex = -1;
        this.selectDataList = this.showallData;
        // 取消所有选中状态
        this.myChart.dispatchAction({
          type: 'downplay',
          seriesIndex: 0,
        });
      } else {
        // 选中新的扇形，表格数据变更成当前选中数据
        this.selectedIndex = dataIndex;
        this.selectTitle = params.name;
        this.selectDataList = this.alldataList[params.data.fields_name];
        // 先取消所有选中状态
        this.myChart.dispatchAction({
          type: 'downplay',
          seriesIndex: 0,
        });
        // 然后选中当前扇形
        this.myChart.dispatchAction({
          type: 'highlight',
          seriesIndex: 0,
          dataIndex: dataIndex,
        });
      }
    },
  },
};
</script>

<style lang="less" scoped>
.out-container {
  width: 100%;
  height: 610px;
  display: flex;
  .left-container {
    width: 300px;
    height: 100%;
    margin-right: 8px;
    .echartarea {
      margin-top: 16px;
      height: 100%;
      width: 100%;
    }
  }
  .right-container {
    flex: 1;
    border: 1px solid rgba(222, 225, 232, 1);
    box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.15);
    border-radius: 8px;
    padding: 8px;
    height: 600px;
    overflow: hidden;
    border: 1px solid #ccc;
    .table-title {
      height: 30px;
      padding: 8px;
      font-weight: 700;
      font-size: 14px;
      line-height: 32px;
      color: rgba(24, 28, 37, 1);
    }
    .fx-scroller {
      width: 100%;
      height: 570px;
      padding: 8px;

      .table-container {
        height: 540px;
        width: 2000px;
      }
    }
  }
}
</style>
