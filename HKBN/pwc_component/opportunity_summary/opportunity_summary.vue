<template>
  <div class="container">
    <div class="right-content">
      <!-- Opportunity Details Table -->
      <div class="table-section">
        <div class="table-header">Opportunity Details</div>
        <fx-table :data="opportunityDetailsData" style="width: 100%" :show-header="false" border>
          <fx-table-column prop="label" width="150"></fx-table-column>
          <fx-table-column prop="value"></fx-table-column>
        </fx-table>
      </div>

      <!-- Revenue Table -->
      <div class="table-section">
        <div class="table-header">Revenue</div>
        <fx-table :data="revenueData" style="width: 100%" :show-header="false" border>
          <fx-table-column prop="label" width="150"></fx-table-column>
          <fx-table-column prop="value"></fx-table-column>
        </fx-table>
      </div>

      <!-- Cost Model Table -->
      <div class="table-section">
        <div class="table-header">Cost Model</div>
        <fx-table :data="costModelData" style="width: 100%" :show-header="false" border>
          <fx-table-column prop="label" width="150"></fx-table-column>
          <fx-table-column prop="value"></fx-table-column>
        </fx-table>
      </div>

      <!-- Approval Information Table -->
      <div class="table-section">
        <div class="table-header">Approval Information</div>
        <fx-table :data="approvalData" style="width: 100%" :show-header="false" border>
          <fx-table-column prop="label" width="150"></fx-table-column>
          <fx-table-column prop="value"></fx-table-column>
        </fx-table>
      </div>

      <!-- Supplementary Information Table -->
      <div class="table-section">
        <div class="table-header">Supplementary Information</div>
        <fx-table :data="supplementaryData" style="width: 100%" :show-header="false" border>
          <fx-table-column prop="label" width="150"></fx-table-column>
          <fx-table-column prop="value"></fx-table-column>
        </fx-table>
      </div>
    </div>
    <div class="left-content">
      <fx-table :data="opportunityItemData" style="width: 100%" class="right-table">
        <fx-table-column label="Opportunity Items">
          <fx-table-column prop="" label="#" width="32">
            <template slot-scope="scope">
              {{ scope.$index + 1 }}
            </template>
          </fx-table-column>
          <fx-table-column prop="field_Cd4r3__c" label="Product Type (Layer 0)">
            <template slot="header">
              Product Type <br />
              (Layer 0)
            </template>
          </fx-table-column>
          <fx-table-column prop="category_layer_1__c" label="Category (Layer 1)">
            <template slot="header">
              Category <br />
              (Layer 1)
            </template>
          </fx-table-column>
          <fx-table-column prop="single_choice__c" label="Sub-Category (Layer 2)">
            <template slot="header">
              Sub-Category <br />
              (Layer 2)
            </template>
          </fx-table-column>
          <fx-table-column prop="product_list__c" label="Products (Layer 3)">
            <template slot="header">
              Products <br />
              (Layer 3)
            </template>
          </fx-table-column>
          <fx-table-column prop="existing_new_service_item__c" label="Existing / New Item"> </fx-table-column>
          <fx-table-column prop="" label="Monthly Revenue per Unit"> </fx-table-column>
          <fx-table-column prop="field_792Xa__c" label="Unit / Quantity"> </fx-table-column>
          <fx-table-column prop=" field_DCb8o__c" label="Duration (Month)">
            <template slot="header">
              Duration <br />
              (Month)
            </template>
          </fx-table-column>
          <fx-table-column prop="field_t94Di__c" label="Total One-Off Revenue"> </fx-table-column>
        </fx-table-column>
      </fx-table>
    </div>
  </div>
</template>

<script>
import { getRequestsList } from './api';
export default {
  data() {
    return {
      detailData: null,
      opportunityDetailsData: [
        { label: 'Account Name', value: '' },
        { label: 'Opportunity Name', value: '' },
      ],
      revenueData: [
        { label: 'Total Revenue (HKD)', value: '' },
        { label: 'Average Monthly Fee (AMF)', value: '' },
        { label: 'Total One-off Revenue', value: '' },
      ],
      costModelData: [
        { label: 'Total Cost', value: '' },
        { label: 'Gross Contribution', value: '' },
        { label: 'Gross Contribution Margin(GC)%', value: '' },
        { label: 'Forecast Category', value: '' },
        { label: 'Probability', value: '' },
      ],
      approvalData: [
        { label: 'Approval Level', value: '' },
        { label: 'PVM Approval', value: '' },
        { label: 'Approval Status', value: '' },
      ],
      supplementaryData: [
        { label: 'Closed Won Reason', value: '' },
        { label: 'Lost Reason', value: '' },
        { label: 'Lead Source', value: '' },
        { label: 'Supplier Payment Term', value: '' },
        { label: 'Special Payment Term', value: '' },
      ],
      opportunityItemData: [],
    };
  },
  methods: {
    async init() {
      //数据处理
      const dataArray = [
        ['account_id__r', 'name'],
        ['totalRevenueHKD2__c', 'average_monthly_fee2__c', 'total_one_off_revenue2__c'],
        [
          'total_cost__c',
          'grossContribution__c',
          'gross_contribution_margin2__c',
          'forecast_category__c',
          'probability_amount',
        ],
        ['approval_level__c', 'PVM_Approval__c', 'approval_status__c'],
        [
          'closed_won_reason__c',
          'lost_reason__c',
          'lead_source__c',
          'supplier_payment_term__c',
          'special_payment_term__c',
        ],
      ];
      //获取对象数据，为得到_id查询对应从对象列表数据
      this.detailData = this.$context.getData() || {};
      //获取NewOpportunityObj对象描述，tableDataArrays内全为主对象字段，根据不同表格放在不同表格中
      FxUI.objectApi.fetch_describe('NewOpportunityObj').then(describe => {
        let fields = describe.objectDescribe.fields;
        console.log('oppoPbjdescribe', describe);
        const tableDataArrays = [
          this.opportunityDetailsData,
          this.revenueData,
          this.costModelData,
          this.approvalData,
          this.supplementaryData,
        ];
        //映射关系：apiName--->值的字段
        //         值的字段---->值
        //实现apiName--->值的翻译
        dataArray.forEach((fieldArray, tableIndex) => {
          if (fieldArray.length === 0) return; // 跳过空数组
          const tableData = tableDataArrays[tableIndex];
          fieldArray.forEach((fieldName, fieldIndex) => {
            if (tableData[fieldIndex] && this.detailData[fieldName] !== undefined) {
              let value = this.detailData[fieldName];
              // 检查字段是否有选项配置
              if (fields[fieldName] && fields[fieldName].options && Array.isArray(fields[fieldName].options)) {
                const option = fields[fieldName].options.find(opt => opt.value === value);
                value = option ? option.label : value;
              }
              tableData[fieldIndex].value = value;
            }
          });
        });
      });

      console.log('detailData', this.detailData);
      let array = null;
      //同理，处理从对象NewOpportunityLinesObj数据
      array = await getRequestsList(this.detailData._id);
      // this.opportunityItemData = res;
      FxUI.objectApi.fetch_describe('NewOpportunityLinesObj').then(describe => {
        let fields = describe.objectDescribe.fields;
        const data = [
          'field_Cd4r3__c',
          'category_layer_1__c',
          'single_choice__c',
          'product_list__c',
          'existing_new_service_item__c',
          'price',
          'field_792Xa__c',
          'field_DCb8o__c',
          'field_t94Di__c',
        ];
        array.forEach(element => {
          data.forEach((item, index) => {
            if (fields[item] && fields[item].options && Array.isArray(fields[item].options)) {
              // 根据值找到对应的选项
              const option = fields[item].options.find(opt => opt.value === element[item]);
              element[item] = option ? option.label : element[item];
            }
            // 如果没有选项配置，保持原值
            else {
              element[item] = element[item];
            }
          });
        });
      });
      this.opportunityItemData = array;
    },
  },
  created() {
    this.init();
  },
  mounted() {},
};
</script>

<style lang="less" scoped>
.container {
  width: 100%;
  display: flex;
  min-width: 0; // 允许flex容器收缩

  .right-content {
    width: 370px;
    min-width: 370px; // 确保右侧内容不会被压缩
    height: 100%;
    margin-right: 8px;
    flex-shrink: 0; // 防止右侧内容收缩
  }
  .left-content {
    flex: 1;
    height: 100%;
    min-width: 0; // 允许左侧内容收缩
    overflow: hidden; // 防止内容溢出
  }
}
.right-table {
  width: 100%;
  overflow-x: auto; // 水平滚动
  overflow-y: auto; // 垂直滚动
}
// 多级表头样式
/deep/ .fx-table thead tr:first-child th {
  background: linear-gradient(90deg, #003e69 0%, #004f88 100%) !important;
  color: white;
  white-space: normal; /* 正常换行 */
  word-break: keep-all; /* 不拆英文单词 */
  overflow-wrap: break-word; /* 超长单词整体换行到下一行 */
}

/deep/ .fx-table thead tr:nth-child(2) th {
  background-color: rgba(0, 88, 153, 1) !important;
  white-space: normal; /* 正常换行 */
  word-break: keep-all; /* 不拆英文单词 */
  overflow-wrap: break-word; /* 超长单词整体换行到下一行 */

  /* 去掉可能加的省略号 */

  color: white;
}

// 右侧表格样式
.right-content {
  overflow-y: auto;

  .table-section {
    &:last-child {
    }

    .table-header {
      background: linear-gradient(90deg, #003e69 0%, #004f88 100%);
      white-space: normal; /* 正常换行 */
      word-break: keep-all; /* 不拆英文单词 */
      overflow-wrap: break-word; /* 超长单词整体换行到下一行 */

      /* 去掉可能加的省略号 */

      color: white;
      font-weight: bold;
      padding: 8px;

      font-size: 13px;
    }
  }
}
</style>
