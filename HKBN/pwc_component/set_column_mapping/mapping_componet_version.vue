<template>
    <!-- 上传阶段 -->
    <fx-dialog
      v-if="!excelUploaded"
      width="400px"
      :visible="true"
      title="Upload Excel File"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
      :show-close="false">
      <div style="text-align: center; padding: 20px;">
        <fx-button type="primary" @click="triggerUpload" :loading="uploading">
          {{ uploading ? 'Uploading...' : 'Select Excel File' }}
        </fx-button>
        <p style="margin-top: 10px; color: #666;">Please select an Excel file (.xls, .xlsx)</p>
      </div>
      <!-- 隐藏的上传组件 -->
      <fx-upload 
        ref="upload"
        :accept="'.xls,.xlsx'"
        :multiple="false" 
        :on-error="onError"
        :on-success="onSuccess"
        :on-exceed="onExceed"
        :max-size="1024 * 10"
        :show-file-list="false"
        :before-upload="beforeUpload"
        style="display: none;">
        <div></div>
      </fx-upload>
    </fx-dialog>

    <!-- 数据处理阶段 -->
    <fx-dialog
      v-else
      width="calc(100% - 40px)"
      :visible="showDialog"
      :title="title"
      @close="handleCloseDialog"
      @closed="destroyComponent">

    <div>
    <div class="table-section">
      <fx-table
        :data="authorityTableData"
        :header-cell-style="setHeaderStyle"
        :row-style="setRowStyle"
        style="width: 100%"
        :size="small"
        @row-click="onRowClick"
      >
        <fx-table-column fixed prop="extra" label="Authority Table" width="240">
          
        </fx-table-column>
        <fx-table-column fixed prop="arrow" label="" width="64" align="center">
          <template>
            <span class="fx-icon-jiantou"></span>
          </template>
        </fx-table-column>
        <fx-table-column fixed prop="display_name" label="Opportunity Fields" width="240"> </fx-table-column>
        <fx-table-column prop="fieldValue" label="Field Value">
             <template slot-scope="scope">
          <div v-if="editingIndex === scope.$index">
            <fx-input
              v-model="scope.row.fieldValue"
              @blur="editingIndex = null"
              @keyup.enter.native="editingIndex = null"
              ref="input"
              clearable
              size="small"
            ></fx-input>
          </div>
          <div v-else>
            {{ scope.row.fieldValue }}
          </div>
          <template/>
        </fx-table-column>
        <fx-table-column fixed="right" label="" width="86" align="center">
          <template slot-scope="scope">
            <fx-button type="text" size="small" style="color: #409eff" @click="handleDeleteAuthorityRow(scope.$index)">Delete</fx-button>
          </template>
        </fx-table-column>

      </fx-table>
    </div>

    <!-- Cost Model -->
    <div class="table-section">
      <fx-table
        :data="costModelData"
        :header-cell-style="setHeaderStyle"
        :row-style="setRowStyle"
        style="width: 100%"
        :size="small"
        @row-click="onCostRowClick"
      >
        <fx-table-column fixed prop="extra" label="Cost Model" width="240"> </fx-table-column>
        <fx-table-column fixed prop="arrow" label="" width="64" align="center">
           <template>
            <span class="fx-icon-jiantou"></span>
          </template>
        </fx-table-column>
        <fx-table-column fixed prop="display_name" label="Opportunity Fields" width="240">
          </fx-table-column>
        <fx-table-column prop="fieldValue" label="Field Value">
            <template slot-scope="scope">
            <div v-if="costEditingIndex === scope.$index">
              <fx-input
                v-model="scope.row.fieldValue"
                @blur="costEditingIndex = null"
                @keyup.enter.native="costEditingIndex = null"
                ref="input"
                clearable
                size="small"
              ></fx-input>
              
            </div>
            <div v-else>
              {{ scope.row.fieldValue }}
            </div>
          </template> </fx-table-column>
        <fx-table-column fixed="right" label="" width="86" align="center">
          <template slot-scope="scope">
            <fx-button type="text" size="small" style="color: #409eff" @click="handleDeleteCostRow(scope.$index)">Delete</fx-button>
          </template>
        </fx-table-column>
      </fx-table>
    </div>

    <!-- FTNS J-Form -->
    <div class="table-section">
      <fx-table
        :data="ftnsJFormData"
        :header-cell-style="setHeaderStyle"
        :row-style="setRowStyle"
        style="width: 100%"
        :size="small"
        @row-click="onJFRowClick"
      >
        <fx-table-column fixed prop="extra" label="FTNS J-Form" width="240"> </fx-table-column>
        <fx-table-column fixed prop="arrow" label="" width="64" align="center">
           <template>
            <span class="fx-icon-jiantou"></span>
          </template>
        </fx-table-column>
        <fx-table-column fixed prop="display_name" label="Opportunity Details Fields" width="240">
        </fx-table-column>

        <fx-table-column v-for="n in ftnsJFormDataCount" :key="n" :prop="`fieldValue${n}`" :label="`Field Value${n}`" width="240">
            <template slot-scope="scope">
            <div v-if="jfEditingIndex === scope.$index">
              <fx-input
                v-model="scope.row[`fieldValue${n}`]"
                @blur="jfEditingIndex = null"
                @keyup.enter.native="jfEditingIndex = null"
                ref="input"
                clearable
                size="small"
              ></fx-input>
              
            </div>
            <div v-else>
             {{ scope.row[`fieldValue${n}`] }}
            </div>
          </template>
           </fx-table-column>

        <fx-table-column fixed="right" label="" width="86" align="center">
          <template slot-scope="scope">
            <fx-button type="text" size="small" style="color: #409eff" @click="handleDeleteFtnsRow(scope.$index)">Delete</fx-button>
          </template>
        </fx-table-column>
      </fx-table>
    </div>
    <div slot="footer" class="dialog-footer">
      <!-- 确定、取消按钮 -->
      <fx-button type="primary" @click="handleSubmit" size="small">Submit</fx-button>
      <fx-button @click="handleCloseDialog" size="small">Cancel</fx-button>
    </div>
    </div>
    </fx-dialog>
 
</template>

<script>

import {transformDataForTable} from './utils.js'
export default {
  name:'MappingPlus',
  props:['userData','data'],
  data() {
    return {
      showDialog:true,
      title:'Set Column Mapping',
      editingIndex: null,
      costEditingIndex:null,
      jfEditingIndex:null,
      // 上传相关
      excelUploaded: false,
      uploading: false,
      timeout: null,
      MyallData: null,
      fieldDescriptions: {},
      // Authority Table 数据
      authorityTableData: null,
      // Cost Model 数据
      costModelData: null,
      // FTNS J-Form 数据
      ftnsJFormData: null,
      ftnsJFormDataCount:0,
      uploadFileData:{}
    };
  },
 
  created(){
  },
  methods: {
    // 上传相关方法
    triggerUpload() {
      const uploadEl = this.$refs.upload.$el.querySelector('input[type="file"]');
      if (uploadEl) {
        uploadEl.click();
      }
    },
    
    beforeUpload(files) {
      console.log('准备上传文件:', files[0].name);
      this.uploading = true;
      return true;
    },

    onSuccess(response, file, fileList) {
      console.log('上传成功', response, file, fileList);
      this.uploading = false;
      
      const filename = file.name;
      const ext = filename.split('.').pop().toLowerCase();
      const requestData = {
        path: response.TempFileName,
        ext: ext,
        filename: filename,
        size: file.size.toString(),
      };
      this.uploadFileData=requestData
      // 处理上传成功后的数据
      this.handleFileUploadSuccess(requestData);
    },

    onExceed(files, fileList, o) {
      this.uploading = false;
      if (o.type == 1) {
        console.log('超数量', files, fileList, o);
      } else if (o.type == 2) {
        this.$message.error('文件大小超出限制');
      } else if (o.type == 3) {
        this.$message.error('文件类型不符合');
      }
    },

    onError(err, file, fileList) {
      console.log('上传失败', err, file, fileList);
      this.uploading = false;
      this.$message.error('文件上传失败，请重试');
    },

    // 处理文件上传成功后的逻辑
    handleFileUploadSuccess(requestData) {
      console.log('处理上传数据:', requestData);
      const params = requestData;
      
      FxUI.fly_api.post('/EM1HKEKAI/fs-open-custom-other-gray/upload/resolveJForm', params).then(res => {
        console.log('解析请求成功', res);
        if (res.Value.code == 0) {
          let timeStamp = res.Value.data;
          console.log('timeStamp', timeStamp);
          this.reSent(timeStamp);
        }
      }).catch(err => {
        console.error('解析请求失败:', err);
        this.$message.error('文件解析失败，请重试');
        this.uploading = false;
      });
    },

    reSent(timeStamp) {
      const params = {
        jobId: timeStamp,
      };
      
      FxUI.fly_api.post('/EM1HKEKAI/fs-open-custom-other-gray/common/getProcess', params).then(res => {
        let code = '';
        res.Value && (code = res.Value.code);
        console.log('轮询结果 code:', code);
        
        if (code == '0') {
          console.log('数据处理完成:', res.Value);
          // 设置数据并切换到表格显示阶段
          this.MyallData = res.Value.data;
          this.excelUploaded = true;
          this.uploading = false;
          // 获取字段描述并转换数据
          this.getDescribe();
        } else if (code == '20008') {
          // 继续轮询
          if (this.timeout) {
            clearTimeout(this.timeout);
            this.timeout = null;
          }
          this.timeout = setTimeout(() => {
            this.reSent(timeStamp);
          }, 2000);
        } else {
          // 处理失败
          this.$message.error('文件处理失败，请重试');
          this.uploading = false;
        }
      }).catch(err => {
        console.error('轮询请求失败:', err);
        this.$message.error('处理过程中出现错误，请重试');
        this.uploading = false;
      });
    },
    setHeaderStyle() {
      return {
        height: '32px',
        lineHeight: '32px',
        padding: '0',
      };
    },
    setRowStyle() {
      return {
        height: '28px',
        lineHeight: '28px',
        padding: '0',
      };
    },
    onRowClick(row) {
      this.editingIndex = this.authorityTableData.indexOf(row);
      this.jfEditingIndex=null
      this.costEditingIndex=null
    },
    onJFRowClick(row) {
      this.jfEditingIndex = this.ftnsJFormData.indexOf(row);
      this.editingIndex=null
      this.costEditingIndex=null
    },
    onCostRowClick(row) {
      this.costEditingIndex = this.costModelData.indexOf(row);
      this.jfEditingIndex=null
      this.editingIndex=null
    },
    async getDescribe(){
      try {
        // 获取 NewOpportunityObj 的字段描述
        const oppoDescribe = await FxUI.objectApi.fetch_describe('NewOpportunityObj');
        this.fieldDescriptions['NewOpportunityObj'] = oppoDescribe.objectDescribe.fields;
        
        // 获取 NewOpportunityLinesObj 的字段描述
        const oppoLinesDescribe = await FxUI.objectApi.fetch_describe('NewOpportunityLinesObj');
        this.fieldDescriptions['NewOpportunityLinesObj'] = oppoLinesDescribe.objectDescribe.fields;
        
        // 所有字段描述获取完成后，转换数据
        this.transformData();
      } catch (err) {
        console.log('获取字段描述失败:', err);
        // 即使获取失败，也尝试转换数据（不带字段描述）
        this.transformData();
      }
    },
    
    transformData() {
      const jfline=['Promotional Offer','Product Type (Layer 0)',
      'Company (Layer 1)','Sub-Category (Layer 2)','Products (Layer 3)',
      'Brands','Monthly Fee Per Line','Unit or Qty','Monthly Revenue','Duration','Total Revenue']
      const auline=['User Escalation Level','Payment Term for Approval']
      const costline=['Total Cost','Gross Contribution','Gross Contribution Margin','Special Payment Term','PVM Approval']
      console.log('转换前的数据:', this.MyallData);
      const transformedData = transformDataForTable(this.MyallData, this.fieldDescriptions);
      this.authorityTableData = transformedData.authorityTableData;
      this.authorityTableData = this.authorityTableData.map((item, index) => ({ ...item, extra: auline[index] || '' })) 
      this.costModelData = transformedData.costModelData;
      this.costModelData=this.costModelData.map((item, index) => ({ ...item, extra: costline[index] || '' }))
      this.ftnsJFormData = transformedData.ftnsJFormData;
      this.ftnsJFormData=this.ftnsJFormData.map((item, index) => ({ ...item, extra: jfline[index] || '' }))
      this.ftnsJFormDataCount=Object.keys(this.ftnsJFormData[0]).length-4
      console.log('转换后的数据:', {
        authorityTableData: this.authorityTableData,
        costModelData: this.costModelData,
        ftnsJFormData: this.ftnsJFormData
      });
    },
    destroyComponent() {
      // 清理定时器
      if (this.timeout) {
        clearTimeout(this.timeout);
        this.timeout = null;
      }
      // 在弹窗关闭时销毁子组件
      this.$destroy();
    },
    handleSubmit(){
      // 处理提交逻辑
      
      const objectData = {};
      
      // 填充 authorityTableData 的数据
      if (this.authorityTableData) {
        this.authorityTableData.forEach(item => {
          if (item.name && item.fieldValue !== undefined) {
            objectData[item.name] = item.fieldValue;
          }
        });
      }
      
      // 填充 costModelData 的数据
      if (this.costModelData) {
        this.costModelData.forEach(item => {
          if (item.name && item.fieldValue !== undefined) {
            objectData[item.name] = item.fieldValue;
          }
        });
      }
      // 处理 FTNS J-Form 数据，创建对象列表
      const batchObjectDataList = [];
      if (this.ftnsJFormData) {
        // 获取有多少组数据（fieldValue1, fieldValue2, ...）
        const fieldValueCount = this.ftnsJFormDataCount;
        
        // 为每组数据创建一个对象
        for (let i = 1; i <= fieldValueCount; i++) {
          const groupData = {};
          this.ftnsJFormData.forEach(item => {
            if (item.name && item[`fieldValue${i}`] !== undefined) {
              groupData[item.name] = item[`fieldValue${i}`];
            }
          });
          batchObjectDataList.push(groupData);
        }
      }
      
      FxUI.objectApi.fetch_describe('NewOpportunityObj').then(describe => {
        console.log("oppodes",describe)
            let fields = describe.objectDescribe.fields;
            Object.keys(objectData).forEach(key => {
              let value = objectData[key]; // 统一使用 objectData
              // 检查字段是否存在且有选项
              if (key == 'gross_contribution_margin2__c') {
                value = (Number.parseFloat(value) * 100).toString();
              }
              if (fields[key] && fields[key].options) {
                const option = fields[key].options.find(opt => opt.label === objectData[key]);
                value = option ? option.value : value;
              }
              objectData[key] = value; // 统一使用 objectData
            });
          const params={
          fillMultiLang:true,
          maskFieldApiNames:{NewOpportunityObj:[]},
          masterCalculateFields: [],
          object_data:{
            ...objectData,
            _id:this.data.objectId,
            'field_EVx68__c':[this.uploadFileData],
            object_describe_api_name:"NewOpportunityObj",
            object_describe_id:"",
            record_type:"default__c"
          },

        }
        FxUI.fly_api.post(`/FHH/EM1HNCRM/API/v1/object/NewOpportunityObj/action/Edit`,params)
            console.log('objectData', objectData);
          });

        FxUI.objectApi.fetch_describe('NewOpportunityLinesObj').then(describe => {
            let fields = describe.objectDescribe.fields;
            batchObjectDataList.forEach(item => {
              Object.keys(item).forEach(key => {
                let value = item[key];
                if (fields[key] && fields[key].options) {
                  const option = fields[key].options.find(opt => opt.label === item[key]);
                  value = option ? option.value : value;
                }
                item[key] = value;
              });
              let params={
                fillMultiLang:true,
                maskFieldApiNames:{NewOpportunityLinesObj:[]},
                masterCalculateFields: [],
                object_data:{
                  ...item,
                  new_opportunity_id:this.data.objectId,
                  object_describe_api_name:"NewOpportunityLinesObj",
                  object_describe_id:"",
                  record_type:"default__c"
                },
              }
               FxUI.fly_api.post(`/FHH/EM1HNCRM/API/v1/object/NewOpportunityLinesObj/action/Add`,params)
            });
           
            console.log('batchObjectDataList', batchObjectDataList);
          });



 
          




        // FxUI.objectUIAction.editObject('NewOpportunityObj',this.detailData._id,{objectData:objectData})
      this.$emit('submit', {
        
        objectData: objectData,
        batchObjectDataList: batchObjectDataList
      });
      this.showDialog=false
      this.$emit("close")
      this.$emit('update:showDialog', false);
    },
    handleCloseDialog(done){
      this.$emit('close');
    this.showDialog=false

      this.$emit('update:showDialog', false);
    },
    handleDeleteAuthorityRow(index) {
    this.authorityTableData.splice(index, 1);
    // 如果当前正在编辑被删除的行，清除编辑状态
    if (this.editingIndex === index) {
      this.editingIndex = null;
    } else if (this.editingIndex > index) {
      // 如果编辑的行在被删除行之后，需要调整索引
      this.editingIndex--;
    }
  },

  // 删除 Cost Model 行
  handleDeleteCostRow(index) {
    this.costModelData.splice(index, 1);
    if (this.costEditingIndex === index) {
      this.costEditingIndex = null;
    } else if (this.costEditingIndex > index) {
      this.costEditingIndex--;
    }
  },

  // 删除 FTNS J-Form 行
  handleDeleteFtnsRow(index) {
    this.ftnsJFormData.splice(index, 1);
    if (this.jfEditingIndex === index) {
      this.jfEditingIndex = null;
    } else if (this.jfEditingIndex > index) {
      this.jfEditingIndex--;
    }
  }
  },
};
</script>

<style lang="less" scoped>
.table-section {
  margin-bottom: 16px;
}

// 修改表头背景色为灰色和高度
/deep/ .fx-table th {
  background-color: #f5f7fa !important;
  border-bottom: 1px solid #e4e7ed;
}

// ::v-deep .el-table__body tr:hover  {
//   background-color: rgba(255, 247, 231, 1) !important; /* 自定义 hover 背景色 */
// }
// /deep/ .el-table__row .hover-row{
//   background-color: rgba(255, 247, 231, 1) !important; /* 自定义 hover 背景色 */

// }

// 箭头样式
/deep/ .el-icon-arrow-right {
  color: #909399;
  font-size: 14px;
}
// ::v-deep .el-table__body-wrapper {
//   overflow-x: hidden !important; /* 先关闭全局横向滚动 */
// }

// /* 定位非固定列区域的滚动条 */
// ::v-deep .el-table__body {
//   overflow-x: auto !important;
//   overflow-y: hidden;
//   display: block;
// }
</style>
