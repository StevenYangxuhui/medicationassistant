/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** GitHub 仓库页面链接（建议 https://github.com/owner/repo） */
  readonly VITE_GITHUB_REPO_URL?: string
  /** 兼容旧变量名（不推荐；可能被系统环境变量污染） */
  readonly VITE_REPO_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
