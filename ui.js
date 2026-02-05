const UI = {
    dolarHoy: 1000,
    totalPresu: 0,

    async inicializar() {
        const res = await API.probarConexion();
        if (res.ok) {
            document.getElementById('status').innerText = "✅ TALLER CONECTADO";
            this.dolarHoy = await API.getDolar();
            document.getElementById('dolar-actual-txt').innerText = this.dolarHoy;
            this.cargarListas();
        }
    },

    async cargarListas() {
        const arts = await API.getArticulos();
        const clis = await API.getClientes();
        this.renderArticulos(arts);
        this.renderClientes(clis);
    },

    // --- BUSCADORES ---
    async buscarClientes(txt) {
        const todos = await API.getClientes();
        this.renderClientes(todos.filter(c => c.nombre_razon_social.toLowerCase().includes(txt.toLowerCase())));
    },

    async buscarArticulos(txt) {
        const todos = await API.getArticulos();
        this.renderArticulos(todos.filter(a => 
            a.nombre.toLowerCase().includes(txt.toLowerCase()) || (a.sku && a.sku.toLowerCase().includes(txt.toLowerCase()))
        ));
    },

    renderArticulos(lista) {
        document.getElementById('lista-articulos').innerHTML = lista.map(a => `
            <option value="${a.precio}" data-nombre="${a.nombre}" data-moneda="${a.moneda}" data-sku="${a.sku || ''}">
                ${a.sku ? '['+a.sku+'] ' : ''}${a.nombre} - $${a.precio} (${a.moneda})
            </option>`).join('');
    },

    renderClientes(lista) {
        document.getElementById('lista-clientes').innerHTML = lista.map(c => `
            <option value="${c.id}" data-tel="${c.telefono || ''}">${c.nombre_razon_social}</option>`).join('');
    },

    // --- LÓGICA PRESUPUESTO ---
    agregarAlDetalle() {
        const sel = document.getElementById('lista-articulos');
        const opt = sel.options[sel.selectedIndex];
        if (!opt) return;
        const precio = opt.dataset.moneda === 'USD' ? parseFloat(opt.value) * this.dolarHoy : parseFloat(opt.value);
        const nota = document.getElementById('presu-nota').value;
        this.dibujarFila(`${opt.dataset.sku ? opt.dataset.sku + ' | ' : ''}${opt.dataset.nombre}${nota ? ' ('+nota+')' : ''}`, precio);
    },

    agregarManual() {
        const desc = document.getElementById('manual-desc').value;
        const precio = parseFloat(document.getElementById('manual-precio').value);
        if (!desc || isNaN(precio)) return alert("Completá descripción y precio manual");
        this.dibujarFila(`* ${desc}`, precio);
        document.getElementById('manual-desc').value = ""; document.getElementById('manual-precio').value = "";
    },

    dibujarFila(detalle, precio) {
        const temp = document.getElementById('template-fila-presu');
        const clon = temp.content.cloneNode(true);
        clon.querySelector('.td-desc').textContent = detalle;
        clon.querySelector('.td-total').textContent = `$ ${precio.toLocaleString('es-AR')}`;
        document.querySelector('#tabla-presu tbody').appendChild(clon);
        this.totalPresu += precio;
        document.getElementById('presu-total').innerText = this.totalPresu.toLocaleString('es-AR');
    },

    prepararImpresion() {
        const selCli = document.getElementById('lista-clientes');
        const optCli = selCli.options[selCli.selectedIndex];
        if (!optCli || selCli.value === "") return alert("Seleccioná un cliente");
        document.getElementById('rep-fecha').innerText = new Date().toLocaleDateString();
        document.getElementById('rep-cliente').innerText = optCli.text;
        document.getElementById('rep-tel').innerText = optCli.dataset.tel || "N/C";
        document.getElementById('rep-num').innerText = Math.floor(1000 + Math.random() * 9000);
        window.print();
    },

    // --- ACCIONES DE GUARDADO ---
    async guardarNuevoCliente() {
        const nom = document.getElementById('cli-nom').value;
        const tel = document.getElementById('cli-tel').value;
        if(!nom) return alert("Nombre obligatorio");
        await API.guardarCliente({ nombre_razon_social: nom, telefono: tel });
        alert("Cliente Guardado");
        document.getElementById('cli-nom').value = ""; document.getElementById('cli-tel').value = "";
        this.cargarListas();
    },

    async guardarNuevoArticulo() {
        const art = {
            nombre: document.getElementById('art-nom').value,
            precio: parseFloat(document.getElementById('art-pre').value),
            sku: document.getElementById('art-sku').value,
            categoria: document.getElementById('art-cat').value,
            moneda: document.getElementById('art-mon').value
        };
        if(!art.nombre || isNaN(art.precio)) return alert("Nombre y Precio obligatorios");
        await API.guardarArticulo(art);
        alert("Artículo Guardado");
        this.cargarListas();
    },

    async actualizarDolar() {
        const nuevo = parseFloat(document.getElementById('dolar-input').value);
        if(isNaN(nuevo)) return alert("Ingresá un número válido");
        await API.updateDolar(nuevo);
        this.dolarHoy = nuevo;
        document.getElementById('dolar-actual-txt').innerText = nuevo;
        alert("Dólar actualizado en base de datos");
    },

    mostrar(id, ev) {
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.getElementById(id).classList.add('active');
        ev.currentTarget.classList.add('active');
    }
};