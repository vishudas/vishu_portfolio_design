import {portfolio} from '../../../lib/portfolio-supabase';
export const dynamic='force-dynamic';
export const GET=(req:Request)=>portfolio(req,'sprint');
export const POST=(req:Request)=>portfolio(req,'sprint');
