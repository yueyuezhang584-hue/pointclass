<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useVenueStore } from '@/stores/venue'
import type { Classroom, ClassroomFormData, ClassroomType } from '@/types'
import { Search, Plus } from '@element-plus/icons-vue'

const venueStore = useVenueStore()
const searchQuery = ref('')
const drawerVisible = ref(false)
const isEdit = ref(false)
const currentVenueId = ref('')

const formData = ref<ClassroomFormData>({
  name: '',
  type: 'ordinary',
  capacity: 50
})

const formRules = {
  name: [{ required: true, message: '请输入教室名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择教室类型', trigger: 'change' }],
  capacity: [{ required: true, message: '请输入容纳人数', trigger: 'blur' }]
}

const typeMap: Record<ClassroomType, string> = {
  ordinary: '普通教室',
  music: '音乐教室',
  art: '美术教室',
  laboratory: '实验室',
  walking: '走班教室'
}

const handleSearch = () => {
  venueStore.fetchVenues()
}

const handleAdd = () => {
  isEdit.value = false
  formData.value = { name: '', type: 'ordinary', capacity: 50 }
  drawerVisible.value = true
}

const handleEdit = (row: Classroom) => {
  isEdit.value = true
  currentVenueId.value = row.id
  formData.value = { ...row }
  drawerVisible.value = true
}

const handleDelete = async (id: string) => {
  await venueStore.deleteVenue(id)
}

const handleSubmit = async () => {
  if (isEdit.value) {
    await venueStore.updateVenue(currentVenueId.value, formData.value)
  } else {
    await venueStore.addVenue(formData.value)
  }
  drawerVisible.value = false
}

onMounted(() => {
  venueStore.fetchVenues()
})
</script>

<template>
  <div class="venue-management">
    <div class="toolbar">
      <el-input
        v-model="searchQuery"
        placeholder="搜索教室..."
        style="width: 200px"
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增教室
      </el-button>
    </div>

    <el-table :data="venueStore.venueList" v-loading="venueStore.loading">
      <el-table-column prop="name" label="教室名称" />
      <el-table-column prop="type" label="教室类型">
        <template #default="{ row }">
          {{ typeMap[row.type as ClassroomType] || row.type }}
        </template>
      </el-table-column>
      <el-table-column prop="capacity" label="容纳人数" width="100">
        <template #default="{ row }">
          {{ row.capacity }} 人
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button link type="danger" size="small" @click="handleDelete(row.id)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 抽屉表单 -->
    <el-drawer v-model="drawerVisible" :title="isEdit ? '编辑教室' : '新增教室'" size="400px">
      <el-form :model="formData" :rules="formRules" label-width="80px">
        <el-form-item label="教室名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入教室名称" maxlength="20" />
        </el-form-item>
        <el-form-item label="教室类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择教室类型" style="width: 100%">
            <el-option
              v-for="item in venueStore.venueTypes"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="容纳人数" prop="capacity">
          <el-input-number v-model="formData.capacity" :min="1" :max="999" style="width: 100%" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="drawerVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<style scoped>
.venue-management {
  height: 100%;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>