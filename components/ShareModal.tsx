import React from 'react'
import type {DashboardData} from '../types'
export function ShareModal({isOpen,onClose}:{isOpen:boolean;onClose:()=>void;data:DashboardData;targetElementId:string}){
 if(!isOpen)return null
 return <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
 <div className="bg-white rounded-xl p-6 text-slate-900"><h2 className="text-xl font-bold">Share the sample</h2>
 <p className="my-4">Only the app link is copied. Your spreadsheet stays on this device.</p>
 <button className="bg-blue-600 text-white p-3 rounded" onClick={async()=>{await navigator.clipboard.writeText(location.origin+location.pathname);onClose()}}>Copy app link</button>
 <button className="p-3" onClick={onClose}>Close</button></div></div>
}
