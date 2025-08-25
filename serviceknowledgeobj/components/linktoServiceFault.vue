<script>
import linkToObj from '../../servicefaultcategoryobj/components/linktoObj';
export default {
  name: 'ServiceKnowledgeObjLinkToServiceFaultCategoryObj',
  props: ['compInfo', 'apiName', 'dataId'],
  extends: linkToObj,
  data() {
    return {
      cusClass: 'vcrm-detail-serviceknowledgeobj-linktoservicefaultcategory',
      listApiName: 'ServiceFaultCategoryObj',
    };
  },
};
</script>
