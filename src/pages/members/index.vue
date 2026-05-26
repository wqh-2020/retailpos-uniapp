<template>
  <view class="members-page">
    <view class="page-header">
      <text class="page-title">会员管理</text>
      <button class="add-btn" @click="onAddMember">+ 新增</button>
    </view>

    <view class="search-bar">
      <input
        v-model="keyword"
        placeholder="搜索会员姓名或手机号"
        class="search-input"
      />
    </view>

    <scroll-view class="member-list" scroll-y>
      <view v-if="members.length === 0" class="empty">
        <text>暂无会员</text>
      </view>

      <view
        v-for="member in members"
        :key="member.id"
        class="member-item"
      >
        <view class="member-info">
          <text class="member-name">{{ member.name }}</text>
          <text class="member-phone">{{ member.phone }}</text>
        </view>
        <view class="member-points">
          <text>积分：{{ member.points }}</text>
        </view>
        <view class="member-actions">
          <button @click="onEditMember(member)">编辑</button>
          <button @click="onDeleteMember(member)">删除</button>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getMembers } from '@/db/members'

const members = ref([])
const keyword = ref('')

const loadMembers = async () => {
  try {
    const result = await getMembers({
      keyword: keyword.value,
      page: 1,
      pageSize: 20
    })
    members.value = result.list || []
  } catch (e) {
    console.error('加载会员失败:', e)
  }
}

const onAddMember = () => {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

const onEditMember = (member) => {
  uni.showToast({ title: '功能开发中', icon: 'none' })
}

const onDeleteMember = (member) => {
  uni.showModal({
    title: '确认删除',
    content: `确定要删除「${member.name}」吗？`,
    success: (res) => {
      if (res.confirm) {
        uni.showToast({ title: '功能开发中', icon: 'none' })
      }
    }
  })
}

onMounted(() => {
  loadMembers()
})
</script>

<style scoped>
.members-page {
  padding: 20rpx;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.page-title {
  font-size: 36rpx;
  font-weight: bold;
}

.add-btn {
  background: #4caf50;
  color: #fff;
  padding: 10rpx 30rpx;
  border-radius: 8rpx;
}

.search-bar {
  margin-bottom: 20rpx;
}

.search-input {
  height: 80rpx;
  padding: 0 20rpx;
  background: #fff;
  border-radius: 8rpx;
  font-size: 28rpx;
}

.member-list {
  height: calc(100vh - 300rpx);
}

.empty {
  text-align: center;
  padding: 100rpx 0;
  color: #999;
}

.member-item {
  background: #fff;
  padding: 20rpx;
  margin-bottom: 20rpx;
  border-radius: 8rpx;
}

.member-name {
  font-size: 32rpx;
  font-weight: bold;
}

.member-phone {
  font-size: 24rpx;
  color: #999;
  margin-left: 20rpx;
}

.member-points {
  margin: 10rpx 0;
  font-size: 28rpx;
  color: #ff9800;
}

.member-actions {
  display: flex;
  justify-content: flex-end;
}

.member-actions button {
  margin-left: 20rpx;
  padding: 10rpx 30rpx;
  border-radius: 8rpx;
  font-size: 24rpx;
}
</style>
