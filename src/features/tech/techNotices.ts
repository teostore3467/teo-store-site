import { supabase } from '../../lib/supabase'
type TechNotice={id:string;user_id:string;order_id:string;title_fr:string;title_ar:string;message_fr:string;message_ar:string;is_read:boolean;read_at:string|null;created_at:string}
export async function loadTechNotices(userId:string,signal?:AbortSignal){
 try{let query=supabase.from('teo_tech_notices_v1').select('id,user_id,order_id,title_fr,title_ar,message_fr,message_ar,is_read,read_at,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(60);if(signal)query=query.abortSignal(signal);const {data,error}=await query;if(error)return [];return ((data??[]) as TechNotice[]).map(n=>({id:'tech:'+n.id,user_id:n.user_id,order_id:null,order_number:null,type:'tech_order',title:n.title_fr,message:n.message_fr,tech_title_ar:n.title_ar,tech_message_ar:n.message_ar,action_url:'/tech/commande/'+n.order_id,is_read:n.is_read,read_at:n.read_at,created_at:n.created_at}))}catch{return []}
}
export async function markTechNotices(userId:string,id?:string){
 let query=supabase.from('teo_tech_notices_v1').update({is_read:true,read_at:new Date().toISOString()}).eq('user_id',userId).eq('is_read',false)
 if(id)query=query.eq('id',id.slice(5))
 const {error}=await query
 return {error:!id&&error&&['42P01','PGRST205'].includes(error.code)?null:error}
}
