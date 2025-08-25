//根据生成时间过滤数据
export function filterDataByTime(data, mode) {
  let startTs, endTs;

  const now = new Date();

  if (mode === 'Past 12 months') {
    const lastYear = new Date(now);
    lastYear.setFullYear(now.getFullYear() - 1);

    startTs = Math.floor(lastYear.getTime());
    endTs = Math.floor(now.getTime());
  } else if (typeof mode === 'number') {
    // 选择具体年份
    const startDate = new Date(mode, 0, 1); // 年初：1月1日
    const endDate = new Date(mode + 1, 0, 1); // 次年1月1日，不含最后一天
    startTs = Math.floor(startDate.getTime());
    endTs = Math.floor(endDate.getTime());
  } else {
    throw new Error('无效的 mode 参数');
  }

  return data.filter(item => {
    return item.generate_date__c >= startTs && item.generate_date__c < endTs;
  });
}

//获取年月日，月份英文名
export function extractDateFromTimestamp(timestamp) {
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 月份从0开始，需要+1

  const Emonth = monthNames[date.getMonth()];
  const day = date.getDate();
  return {
    year,
    month,
    day,
    Emonth,
  };
}
