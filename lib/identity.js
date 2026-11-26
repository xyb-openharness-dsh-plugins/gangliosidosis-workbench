/**
 * 身份常量：插件 id、API 前缀、数据根目录名、UI 入口（神经节苷脂贮积症 (GM1/GM2) · 小苷宝 GanglioPal · 罕见病 #30 / 国家目录 #168）。
 * `PLUGIN_ID` 必须与 cordis.patch.yml 的 insert id 一致（gangliosidosis-main）。
 * `API_PREFIX` 必须为包名 slug（gangliosidosis-workbench）子串，保证路由同源不碰撞。
 */
export const PLUGIN_ID = 'gangliosidosis-main'
export const PACKAGE_NAME = '@xyb-community/gangliosidosis-workbench'
export const API_PREFIX = 'gangliosidosis'
export const HOME_DIR = 'gangliosidosis'
export const DB_FILE = 'gangliosidosis_workbench.sqlite'
export const UI_ENTRY = 'index.html'
export const DEV_PORT = 7865
