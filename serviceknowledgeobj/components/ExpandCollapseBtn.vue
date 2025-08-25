<template>
  <div class="expand-collapse-btn">
    <i class="p-unicode" style="font-size: 14px">
      <!-- 展开状态，箭头向下 -->
      <svg v-if="isExpand" width="9" height="6" viewBox="0 0 9 6" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M0.25216 1.74516C-0.301044 1.19454 0.0889025 0.25 0.86943 0.25H7.14455C7.9231 0.25 8.31395 1.19046 7.76472 1.74226L4.64185 4.87982C4.30094 5.22234 3.74692 5.22363 3.40441 4.88272L0.25216 1.74516Z"
          fill="#737C8C"
        />
      </svg>
      <!-- 收起状态，箭头向左 -->
      <svg v-else width="6" height="9" viewBox="0 0 6 9" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M4.25484 8.74784C4.80546 9.30104 5.75 8.91109 5.75 8.13057V1.85545C5.75 1.0769 4.80954 0.686046 4.25774 1.23528L1.12018 4.35815C0.77766 4.69906 0.77637 5.25308 1.11728 5.59559L4.25484 8.74784Z"
          fill="#737C8C"
        />
      </svg>
    </i>
  </div>
</template>

<script>
export default {
  name: 'ExpandCollapseBtn',
  props: {
    // 是否展开内容，true 展开，false 收起
    isExpand: {
      type: Boolean,
      default: true,
    },
  },
};
</script>

<style lang="less" scoped>
.expand-collapse-btn {
  cursor: pointer;
}
</style>
