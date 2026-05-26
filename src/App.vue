<template>
  <view class="app">
    <text>聚买买零售收银系统 v1.0.0</text>
    <text class="hint">uni-app 项目已创建</text>
    <text class="hint">请使用 HBuilderX 打开此项目</text>
    <text class="hint">然后进行云打包成 Android APK</text>
  </view>
</template>

<script setup>
import { onLaunch } from "@dcloudio/uni-app";

onLaunch(() => {
  console.log("App Launch");
  uni.showToast({
    title: '项目创建成功！',
    icon: 'success'
  })
});
</script>

<style>
.app {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  font-size: 32rpx;
  background: linear-gradient(180deg, #4CAF50 0%, #388E3C 100%);
  color: #fff;
}

.hint {
  margin-top: 30rpx;
  font-size: 28rpx;
  opacity: 0.8;
}
</style>
