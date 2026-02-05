const SUPABASE_URL = 'https://jortziravvzmxgiggfyd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_5EEWlW_gQKo5RBr3KEYn5A_kvepIZXf';
let _supabase = null;

const API = {
    conectar() {
        if (typeof supabase === 'undefined') return false;
        _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
        return true;
    },
    async probarConexion() {
        if (!_supabase) this.conectar();
        try {
            const { error } = await _supabase.from('articulos').select('id').limit(1);
            if (error) throw error;
            return { ok: true };
        } catch (err) { return { ok: false, error: err.message }; }
    },
    async getArticulos() {
        const { data } = await _supabase.from('articulos').select('*').order('nombre');
        return data || [];
    },
    async getClientes() {
        const { data } = await _supabase.from('clientes').select('*').order('nombre_razon_social');
        return data || [];
    },
    async guardarCliente(cliente) {
        return await _supabase.from('clientes').insert([cliente]);
    },
    async guardarArticulo(articulo) {
        return await _supabase.from('articulos').insert([articulo]);
    },
    async getDolar() {
        const { data } = await _supabase.from('configuracion').select('valor').eq('clave', 'dolar_blue').single();
        return data ? data.valor : 1000;
    },
    async updateDolar(nuevoValor) {
        return await _supabase.from('configuracion').update({ valor: nuevoValor }).eq('clave', 'dolar_blue');
    }
};