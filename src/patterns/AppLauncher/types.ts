import type { Component } from 'vue'

export interface UidAppLauncherApp {
  key: string
  label: string
  href: string
  icon?: Component
  target?: 'same' | 'blank'
  group?: string
  required?: boolean
  current?: boolean
}

export interface UidAppLauncherLayout {
  pinned: string[]
}
