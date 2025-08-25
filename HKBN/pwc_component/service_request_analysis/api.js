//获取数据列表
export function getRequestsList(id) {
  const params = {
    extractExtendInfo: true,
    ignore_scene_record_type: false,
    include_describe: false,
    include_layout: false,
    search_query_info: JSON.stringify({
      limit: 2000,
      offset: 0,
      filters,
      filters: [{ field_name: 'account_id', field_values: [id], operator: 'EQ' }],
    }),
  };
  //服务请求对象列表数据
  return new Promise((resolve, reject) => {
    FxUI.fly_api
      .post(`/FHH/EM1HNCRM/API/v1/object/ServiceRequestObj/controller/List`, params)
      .then(res => {
        resolve((res.Value && res.Value.dataList) || []);
      })
      .catch(err => {
        console.log(err);
        reject(err);
      });
  });
}
