//数据分组
export function groupByProperty(array, property) {
  return array.reduce((groups, item) => {
    const key = item[property];
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(item);
    return groups;
  }, {});
}

// 将分组对象转换为 ECharts 饼图数据格式
export function convertToChartData(groupedObject) {
  return Object.keys(groupedObject).map(key => ({
    name: key,
    value: groupedObject[key].length,
  }));
}
