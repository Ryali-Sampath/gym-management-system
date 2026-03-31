import { api } from './client'
export async function login(email,password){ const d=await api.post('/auth/login',{email,password}); localStorage.setItem('token',d.token); localStorage.setItem('user',JSON.stringify(d.user)); return d }
export function logout(){ localStorage.removeItem('token'); localStorage.removeItem('user') }
export function getUser(){ try{return JSON.parse(localStorage.getItem('user'))}catch{ return null } }
export function isAuth(){ return !!localStorage.getItem('token') }
