<template>
  <div class="no-permission">
    <div class="no-permission-icon">
      <span class="fx-icon-lock"></span>
    </div>
    <div class="no-permission-text">
      <span>{{haveNoPerssion}}</span>
    </div>
  </div>
</template>

<script>
export default {
  //知识库内容无权限查看组件
  name: 'KnowledgeContentNoPermission',
  data(){
    return{
      haveNoPerssion:$t('mfg-ai.knowledge.have_no_view_permission'),
    }
  }
};
</script>

<style lang="less" scoped>
.no-permission {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  height: 289px;
  color: #91959E;
  .fx-icon-lock{
    color:#91959E
  }
  .no-permission-icon {
    width: 28px;
    height: 20px;
    font-size: 28px;
    margin-bottom: 30px;
  }
}
</style>
