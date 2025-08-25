// 查询知识记录详情
export function queryKnowledgeRecordDetail(id) {
  const params = {
    id,
  };

  return new Promise((resolve, reject) => {
    CRM.util.FHHApi(
      {
        url: '/EM1HESERVICE2/eservice/knowledge/queryKnowledgeRecordDetail',
        data: params,
        success: res => {
          if (res.Result.StatusCode === 0) {
            resolve(res.Value.data);
          } else {
            reject(res.Result.FailureMessage);
          }
        },
      },
      {
        errorAlertModel: 1,
      }
    );
  });
}

// 点赞或点踩数，interactiveType = be_helpful 或 not_helpful
export function updateHelpfulOrNotHelpfulCount(interactiveType, id) {
  if (!interactiveType || !id) {
    return Promise.reject($t('eservice.ai.param_error'));
  }

  return new Promise((resolve, reject) => {
    CRM.util.FHHApi(
      {
        url: '/EM1HESERVICE2/eservice/knowledge/updateKnowledgeRecordCount',
        data: {
          apiName: interactiveType,
          id,
        },
        success: res => {
          if (res.Result.StatusCode === 0) {
            resolve(res.Value.data);
          } else {
            reject(res.Result.FailureMessage);
          }
        },
      },
      {
        errorAlertModel: 1,
      }
    );
  });
}

//  取消点赞或点踩数，interactiveType = be_helpful 或 not_helpful
export function cancelHelpfulOrNotHelpfulCount(interactiveType, id) {
  if (!interactiveType || !id) {
    return Promise.reject($t('eservice.ai.param_error'));
  }

  return new Promise((resolve, reject) => {
    CRM.util.FHHApi(
      {
        url: '/EM1HESERVICE2/eservice/knowledge/cancelKnowledgeRecordHelpful',
        data: {
          apiName: interactiveType,
          id,
        },
        success: res => {
          if (res.Result.StatusCode === 0) {
            resolve(res.Value.data);
          } else {
            reject(res.Result.FailureMessage);
          }
        },
      },
      {
        errorAlertModel: 1,
      }
    );
  });
}

// 更新「知识记录」中附件的预览或下载数，operator = preview 或 download
export function updateKnowledgeAttachmentCount(filePath, knowledgeId, operator) {
  if (!filePath || !knowledgeId || !operator) {
    return Promise.reject($t('eservice.ai.param_error'));
  }

  return new Promise((resolve, reject) => {
    CRM.util.FHHApi(
      {
        url: '/EM1HESERVICE2/eservice/knowledge/increaseAttachmentRecordCount',
        data: {
          fileId: filePath,
          knowledgeId,
          operator,
        },
        success: res => {
          if (res.Result.StatusCode === 0) {
            resolve(res.Value.data);
          } else {
            reject(res.Result.FailureMessage);
          }
        },
      },
      {
        errorAlertModel: 1,
      }
    );
  });
}

// 根据 feed_id 字段获取 feedId
export function fetchFeedId(_id) {
  if (!_id) {
    return Promise.reject($t('eservice.ai.param_error'));
  }

  return new Promise((resolve, reject) => {
    CRM.util.FHHApi(
      {
        url: '/EM1HFEED/FsFeed/getFeedByObjectId',
        data: {
          apiName: 'BlogObj',
          dataId: _id,
        },
        success: res => {
          if (res.Result.StatusCode === 0) {
            resolve(res.Value);
          } else {
            reject(res.Result.FailureMessage);
          }
        },
      },
      {
        errorAlertModel: 1,
      }
    );
  });
}

// 获取知识来源内容，目前是当知识来源为"feed"时，才通过这个接口获取内容
export function getSourceContent(options) {
  if (!options) {
    return Promise.reject($t('eservice.ai.param_error'));
  }

  return new Promise((resolve, reject) => {
    CRM.util.FHHApi(
      {
        url: '/EM1HNCRM/API/v1/object/knowledgeSource/service/getSourceContent',
        data: options,
        success: res => {
          if (res.Result.StatusCode === 0) {
            resolve(res.Value.result);
          } else {
            reject(res.Result.FailureMessage);
          }
        },
      },
      {
        errorAlertModel: 1,
      }
    );
  });
}
