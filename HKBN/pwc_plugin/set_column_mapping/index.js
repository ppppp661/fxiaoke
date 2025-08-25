/**
 * @description 需求：2025-08-HK客开 - 整合版本
 * @author zhb
 * @created_time 2025-08
 * @updated_time 2025-08
 */
import MappingPlus from './mapping_plugin_version.vue';

export default class MyPlusPlugin {
  // 客开自定义插件这里的 context，就是标准产品md2.0里的 hookParam
  handleMdRenderBefore(context, service) {
    let addBtn = [
      {
        action: 'upLoadAJfrom',
        label: 'upload a J-form Plus',
        callBack: () => this.createDialog(context, service),
      },
    ];

    let res = {
      buttons: {
        add: addBtn,
      },
    };
    return res;
  }

  createDialog(context, service) {
    let ps = service.api.pluginServiceFactory({
      pluginApiName: 'uploadJform',
    });
    FxUI.create({
      components: {
        MappingPlus,
      },
      template: `<MappingPlus :showDialog.sync="showDialog" @submit="handleSubmit" @cancel="handleCancel" ref='mappingComponent'></MappingPlus>`,
      data() {
        return {
          showDialog: true,
        };
      },
      methods: {
        handleCancel() {
          this.$refs.mappingComponent.$destroy();
        },
        async handleSubmit(data) {
          // 这里可以处理提交的数据
          let objdata = data.objectData;
          let uploadFileData = data.uploadFileData;
          // 比如调用 updateMaster 等操作

          let batchObjectDataList = data.batchObjectDataList.map(item => ({
            ...item,
            object_describe_api_name: 'NewOpportunityLinesObj',
            record_type: 'default__c',
          }));
          await FxUI.objectApi.fetch_describe('NewOpportunityObj').then(describe => {
            let fields = describe.objectDescribe.fields;
            Object.keys(objdata).forEach(key => {
              let value = objdata[key]; // 统一使用 objdata
              if (key == 'gross_contribution_margin2__c') {
                value = (Number.parseFloat(value) * 100).toString();
              }
              // 检查字段是否存在且有选项
              if (fields[key] && fields[key].options) {
                const option = fields[key].options.find(opt => opt.label === objdata[key]);
                value = option ? option.value : value;
              }

              objdata[key] = value; // 统一使用 objdata
            });
            ps.dataUpdater.updateMaster({
              ...objdata,
              field_EVx68__c: [uploadFileData],
            });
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
            });
            ps.dataUpdater.add(batchObjectDataList);
            ps.end();
          });
          this.$refs.mappingComponent.$destroy();
        },
      },
    });
  }

  apply() {
    return [
      {
        event: 'md.render.before',
        functional: (context, service) => {
          return this.handleMdRenderBefore.call(this, context, service);
        },
      },
    ];
  }
}
