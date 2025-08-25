const mockData = {
  jformDataList: [
    {
      dataList: [
        {
          approval_level__c: 'Escalate To Sales Team Leader',
          payment_term_for_approval__c: 60.0,
        },
      ],
      moduleName: 'Authority Table',
      moduleShowName: 'Authroization Level',
      moduleShowFieldList: ['approval_level__c', 'payment_term_for_approval__c'],
    },
    {
      dataList: [
        {
          PVM_Approval__c: 'Yes',
          grossContribution__c: '1656',
          gross_contribution_margin2__c: '0.23469387755102',
          total_cost__c: 5400.0,
          special_payment_term__c: 'Yes',
        },
      ],
      moduleName: 'Pre-defined Cost List',
      moduleShowName: 'Cost Model',
      moduleShowFieldList: [
        'total_cost__c',
        'grossContribution__c',
        'gross_contribution_margin2__c',
        'special_payment_term__c',
        'PVM_Approval__c',
      ],
    },
    {
      dataList: [
        {
          single_choice__c: '1_Fixed_IP',
          field_792Xa__c: 4.0,
          monthly_revenue__c: 588.0,
          field_DCb8o__c: 12.0,
          brands__c: 'Akamai',
          field_Cd4r3__c: 'FTNS',
          product_list__c: 'BB200SV',
          category_layer_1__c: 'Broadband',
          promotional_offer__c: 'None',
          monthly_fee_per_line__c: 388.0,
          field_t94Di__c: '7056',
        },
        {
          single_choice__c: 'Local_Data',
          brands__c: 'Futong Technology (富通科技）',
          field_Cd4r3__c: 'FTNS',
          product_list__c: 'METRO10 or below per end',
          category_layer_1__c: 'Data_Services',
          promotional_offer__c: 'None',
        },
        {
          single_choice__c: '1_Fixed_IP',
          brands__c: 'Integrity Technology (永信至誠）',
          field_Cd4r3__c: 'FTNS',
          product_list__c: 'Aruba AP22 Based Plan (The First AP)',
          category_layer_1__c: 'Broadband',
          promotional_offer__c: 'None',
        },
      ],
      moduleName: 'FTNS J-Form',
      moduleShowName: 'FTNS J-Form',
      moduleShowFieldList: [
        'promotional_offer__c',
        'field_Cd4r3__c',
        'category_layer_1__c',
        'single_choice__c',
        'product_list__c',
        'brands__c',
        'monthly_fee_per_line__c',
        'field_792Xa__c',
      ],
    },
  ],
  moduleObjectMapping: {
    'FTNS J-Form': 'NewOpportunityLinesObj',
    'Authority Table': 'NewOpportunityObj',
    'Pre-defined Cost List': 'NewOpportunityObj',
  },
};

// 数据转换函数
function transformDataForTable(mockData, fieldDescriptions = {}) {
  const { jformDataList, moduleObjectMapping } = mockData;
  const result = {};

  // 辅助函数：处理字段值，将 None 和空值转换为 ''
  const formatFieldValue = value => {
    if (value === null || value === undefined || value === '' || value === 'None') {
      return '';
    }
    return value;
  };

  // 辅助函数：获取字段的显示名称
  const getDisplayName = (fieldName, objectName) => {
    const objectFields = fieldDescriptions[objectName];
    if (objectFields && objectFields[fieldName] && objectFields[fieldName].label) {
      return objectFields[fieldName].label;
    }
    return fieldName; // 如果没有找到 label，返回原字段名
  };

  jformDataList.forEach(module => {
    const { moduleName, moduleShowName, dataList, moduleShowFieldList } = module;
    const showFields = moduleShowFieldList || [];
    const objectName = moduleObjectMapping[moduleName];

    if (moduleName === 'Authority Table') {
      // Authority Table 转换 - 只显示 moduleShowFieldList 中指定的字段
      if (showFields.length > 0) {
        result.authorityTableData = showFields.map(fieldName => ({
          name: fieldName,
          opportunityFields: fieldName,
          fieldValue: formatFieldValue(dataList[0] && dataList[0][fieldName]),
          display_name: getDisplayName(fieldName, objectName),
        }));
      } else {
        // 如果没有指定字段列表，则显示所有字段
        result.authorityTableData = Object.keys(dataList[0] || {}).map(fieldName => ({
          name: fieldName,
          opportunityFields: fieldName,
          fieldValue: formatFieldValue(dataList[0][fieldName]),
          display_name: getDisplayName(fieldName, objectName),
        }));
      }
    } else if (moduleName === 'Pre-defined Cost List') {
      // Cost Model 转换 - 只显示 moduleShowFieldList 中指定的字段
      if (showFields.length > 0) {
        result.costModelData = showFields.map(fieldName => ({
          name: fieldName,
          opportunityFields: fieldName,
          fieldValue: formatFieldValue(dataList[0] && dataList[0][fieldName]),
          display_name: getDisplayName(fieldName, objectName),
        }));
      } else {
        // 如果没有指定字段列表，则显示所有字段
        result.costModelData = Object.keys(dataList[0] || {}).map(fieldName => ({
          name: fieldName,
          opportunityFields: fieldName,
          fieldValue: formatFieldValue(dataList[0][fieldName]),
          display_name: getDisplayName(fieldName, objectName),
        }));
      }
    } else if (moduleName === 'FTNS J-Form') {
      // FTNS J-Form 转换 - 只显示 moduleShowFieldList 中指定的字段
      let fieldsToShow = showFields;
      if (fieldsToShow.length === 0) {
        // 如果没有指定字段列表，则收集所有字段
        const allFields = new Set();
        dataList.forEach(item => {
          Object.keys(item).forEach(key => allFields.add(key));
        });
        fieldsToShow = Array.from(allFields);
      }

      result.ftnsJFormData = fieldsToShow.map(fieldName => {
        const row = {
          name: fieldName,
          opportunityFields: fieldName,
          display_name: getDisplayName(fieldName, objectName),
        };

        // 为每个数据项创建对应的字段值列
        dataList.forEach((item, index) => {
          row[`fieldValue${index + 1}`] = formatFieldValue(item[fieldName]);
        });

        return row;
      });
    }
  });

  return result;
}

export { transformDataForTable, mockData };
