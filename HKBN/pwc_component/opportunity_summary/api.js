export function getRequestsList(id) {
  const params = {
    extractExtendInfo: true,
    ignore_scene_record_type: false,
    include_describe: false,
    include_layout: false,
    search_query_info: JSON.stringify({
      limit: 2000,
      offset: 0,
      filters: [{ field_name: 'new_opportunity_id', field_values: [id], operator: 'EQ' }],
    }),
  };
  //服务请求对象列表数据
  return new Promise((resolve, reject) => {
    FxUI.fly_api
      .post(`/FHH/EM1HNCRM/API/v1/object/NewOpportunityLinesObj/controller/RelatedList`, params)
      .then(res => {
        resolve((res.Value && res.Value.dataList) || []);
        // 设置分页参数
        // if (res.Result.StatusCode === 0 && apiName === this.apiName.masterObj) {
        //   this.requestInfo.total = res.Value.total;
        // }
      })
      .catch(err => {
        console.log(err);
        reject(err);
      });
  });
}
