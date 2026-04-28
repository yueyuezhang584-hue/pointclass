<script setup lang="ts">
import { ref, watch } from 'vue'

interface Props {
  selectedWeek: number
}

interface Emits {
  (e: 'change', week: number): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const weekList = ['周一', '周二', '周三', '周四', '周五', '周六', '周日']

const localSelected = ref(props.selectedWeek)

watch(() => props.selectedWeek, (val) => {
  localSelected.value = val
})
</script>

<template>
  <div class="week-selector">
    <el-radio-group v-model="localSelected" @change="emit('change', $event)">
      <el-radio-button
        v-for="(week, index) in weekList"
        :key="index"
        :label="index + 1"
      >
        {{ week }}
      </el-radio-button>
    </el-radio-group>
  </div>
</template>

<style scoped>
.week-selector {
  padding: 8px 0;
}
</style>
