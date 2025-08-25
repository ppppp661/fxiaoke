<template>
  <div class="content-wrapper">
    <slot></slot>
  </div>
</template>

<script>
export default {
  name: 'ContentWrapper',
};
</script>
<style scoped>
.content-wrapper {
  max-width: 1200px; /* 调整为你需要的宽度 */
  margin: 0 auto; /* 居中 */
  padding: 0 20px; /* 左右留白 */
}
</style>
