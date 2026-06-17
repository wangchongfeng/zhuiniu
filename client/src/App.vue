<template>
  <n-config-provider :theme="darkTheme" :theme-overrides="themeOverrides">
    <n-message-provider>
      <n-dialog-provider>
        <EventList />
      </n-dialog-provider>
    </n-message-provider>
  </n-config-provider>
</template>

<script setup>
import { darkTheme } from 'naive-ui'
import EventList from './views/EventList.vue'

const themeOverrides = {
  common: {
    primaryColor: '#4a9eff',
    primaryColorHover: '#3d8ae6',
    primaryColorPressed: '#2d7ad6',
    borderRadius: '6px',
    borderRadiusSmall: '4px',
  },
  DataTable: {
    thColor: '#222228',
    tdColor: '#1e1e24',
    borderColor: '#2a2a32',
    borderRadius: '8px',
  },
  Input: {
    color: '#222228',
    border: '1px solid #333',
    borderHover: '1px solid #555',
    borderFocus: '1px solid #4a9eff',
    colorFocus: '#222228',
    placeholderColor: '#555',
  },
  Select: {
    peers: {
      InternalSelection: {
        color: '#222228',
        border: '1px solid #333',
        borderHover: '1px solid #555',
        borderFocus: '1px solid #4a9eff',
        placeholderColor: '#555',
      },
      InternalSelectMenu: {
        color: '#282830',
        optionColorHover: '#333340',
        optionColorActive: '#2a3a50',
        optionTextColor: '#e0e0e0',
        optionTextColorActive: '#4a9eff',
        borderRadius: '8px',
      },
    },
  },
  Dialog: {
    color: '#1e1e24',
    textColor: '#e0e0e0',
    borderRadius: '12px',
  },
  Pagination: {
    itemColor: '#222228',
    itemColorHover: '#333340',
    itemTextColor: '#999',
    itemTextColorHover: '#e0e0e0',
    itemColorActive: '#4a9eff',
    itemTextColorActive: '#fff',
    buttonColor: '#222228',
    buttonTextColor: '#999',
    buttonTextColorHover: '#e0e0e0',
  },
}
</script>
