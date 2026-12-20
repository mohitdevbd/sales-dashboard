import type {DashboardData} from '../types'
export const generateShareUrl=(_data:DashboardData,_title?:string,_desc?:string)=>location.origin+location.pathname
export const parseShareUrl=():DashboardData|null=>null
export const clearShareUrl=()=>history.replaceState(null,'',location.pathname)
