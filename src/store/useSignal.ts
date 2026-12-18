import { create } from 'zustand';
import { persist } from 'zustand/middleware';
export type Mode = 'particle' | 'liquid' | 'wave';
type Settings = { sensitivity:number; motion:number; density:number; glow:number; autoRotate:boolean; reduced:boolean };
export const defaults: Settings = { sensitivity:1, motion:1, density:1, glow:1, autoRotate:true, reduced:false };
type Store = Settings & { mode:Mode; setMode:(mode:Mode)=>void; set:<K extends keyof Settings>(key:K,value:Settings[K])=>void; reset:()=>void };
export const useSignal = create<Store>()(persist((set)=>({...defaults, mode:'particle', setMode:(mode)=>set({mode}), set:(key,value)=>set({[key]:value}), reset:()=>set(defaults)}), {name:'signal-preferences', partialize:(s)=>({sensitivity:s.sensitivity,motion:s.motion,density:s.density,glow:s.glow,autoRotate:s.autoRotate,reduced:s.reduced})}));
