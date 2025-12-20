<template>
  <el-card shadow="hover" class="team-info-card">
    <el-space direction="vertical" :size="12" fill>
      <el-descriptions
        :column="1"
        border
        size="large"
        label-align="right"
        label-width="120px"
      >
        <el-descriptions-item label="ФИО">
          <el-text type="primary" tag="strong">{{ fio }}</el-text>
        </el-descriptions-item>

        <el-descriptions-item label="Nickname">
          <el-tag type="info" size="large">{{ nickname }}</el-tag>
        </el-descriptions-item>

        <el-descriptions-item label="Steam">
          <el-link
            :href="steam"
            target="_blank"
            type="primary"
            :icon="Link"
            :underline="false"
          >
            {{ getDomain(steam) }}
          </el-link>
        </el-descriptions-item>

        <el-descriptions-item label="Faceit">
          <el-link
            :href="faceit"
            target="_blank"
            type="success"
            :icon="Link"
            :underline="false"
          >
            {{ getDomain(faceit) }}
          </el-link>
        </el-descriptions-item>

        <el-descriptions-item label="Telegram">
          <el-link
            :href="telegram"
            target="_blank"
            type="info"
            :icon="Link"
            :underline="false"
          >
            {{ getDomain(telegram) }}
          </el-link>
        </el-descriptions-item>
      </el-descriptions>
    </el-space>
  </el-card>
</template>

<script setup>
import { Link } from '@element-plus/icons-vue'

const props = defineProps({
  fio: String,
  steam: String,
  faceit: String,
  nickname: String,
  telegram: String
})

const getDomain = (url) => {
  if (!url) return 'Не указано'
  try {
    return new URL(url).hostname.replace('www.', '')
  } catch {
    return url
  }
}
</script>

<style lang="scss" scoped>
.team-info-card {
  border: 2px solid var(--el-color-warning);
  border-radius: 15px;

  :deep(.el-card__body) {
    padding: 20px;
  }
}

:deep(.el-descriptions) {
  width: 100%;

  .el-descriptions__label {
    font-weight: 600;
    color: var(--el-text-color-regular);
  }

  .el-descriptions__content {
    display: flex;
    align-items: center;
    gap: 8px;
  }
}

@media (max-width: 768px) {
  .team-info-card {
    :deep(.el-card__body) {
      padding: 16px;
    }
  }

  :deep(.el-descriptions) {
    .el-descriptions__label {
      label-width: 100px;
    }
  }
}
</style>