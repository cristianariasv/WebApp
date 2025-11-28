/* ============================================================
   scripts.js — VERSIÓN ROBUSTA PARA DEPURAR (clientes + mascotas)
   Reemplaza TODO el contenido actual por este.
============================================================ */

(function(){

  // ---------------- utilidades ----------------
  function getBasePath(){
    // calcula el context path (si tu app está en /MiApp devuelve '/MiApp', si está en root devuelve '')
    const parts = window.location.pathname.split('/');
    // parts[0] == "" ; parts[1] == context or index.html
    const maybeContext = parts[1];
    // evita tomar 'index.html' como contexto: si contiene '.' no lo tomamos
    if(!maybeContext || maybeContext.indexOf('.') !== -1) return '';
    return '/' + maybeContext;
  }

  function safeJsonResponse(response){
    // intenta parsear JSON; si no puede devuelve texto bruto
    return response.text().then(text => {
      try {
        return JSON.parse(text);
      } catch(e){
        // devuelve objeto con señal de parse error para diagnóstico
        return { __rawText: text, __parseError: true };
      }
    });
  }

  function logFetch(url, init){
    console.log("[fetch] ->", url, init || {});
  }

  function showError(title, msg){
    console.error(title, msg);
    alert(title + "\n" + msg);
  }

  const BASE = getBasePath(); // ejemplo: '/MiApp' o ''

  // ------------------ CLIENTES --------------------

  async function registrarCliente(){
    const data = {
      nombres: document.getElementById("cli-nombre").value || "",
      direccion: document.getElementById("cli-direccion").value || "",
      telefono: document.getElementById("cli-telefono").value || ""
    };

    const url = BASE + "/ClienteController";
    const init = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    };

    try {
      logFetch(url, init);
      const resp = await fetch(url, init);
      console.log("[response status]", resp.status);
      const body = await safeJsonResponse(resp);
      console.log("[response body]", body);

      if(resp.ok){
        // si servidor devuelve JSON con {id: ...}
        if(body && !body.__parseError && (body.id !== undefined || body.success !== undefined)){
          alert("Cliente registrado correctamente. ID: " + (body.id ?? body.success));
          cargarClientes();
        } else if(body && body.__parseError){
          // servidor devolvió texto, mostrarlo
          alert("Respuesta (no JSON) del servidor: " + body.__rawText);
          cargarClientes();
        } else {
          alert("Registro completado (respuesta inesperada): " + JSON.stringify(body));
          cargarClientes();
        }
      } else {
        showError("Error al registrar cliente", JSON.stringify(body));
      }
    } catch(err){
      showError("Error de red al registrar cliente", err.message || err);
    }
  }

  async function cargarClientes(){
    const url = BASE + "/ClienteController";
    const init = { method: "GET" };
    try {
      logFetch(url, init);
      const resp = await fetch(url, init);
      console.log("[response status]", resp.status);
      const body = await safeJsonResponse(resp);
      console.log("[response body]", body);

      if(!resp.ok){
        showError("Error cargando clientes", JSON.stringify(body));
        return;
      }

      // Si body es { __parseError: true } -> servidor devolvió texto
      if(body && body.__parseError){
        showError("Respuesta inesperada del servidor (no JSON)", body.__rawText);
        return;
      }

      // body debería ser array
      const lista = Array.isArray(body) ? body : [];
      const tbody = document.querySelector("#tablaClientes tbody");
      if(!tbody){
        console.warn("No se encontró #tablaClientes tbody en el DOM");
        return;
      }
      tbody.innerHTML = "";
      lista.forEach(cli => {
        tbody.innerHTML += `
          <tr>
            <td>${cli.id ?? ""}</td>
            <td>${cli.nombres ?? ""}</td>
            <td>${cli.direccion ?? ""}</td>
            <td>${cli.telefono ?? ""}</td>
          </tr>
        `;
      });
    } catch(err){
      showError("Error de red al cargar clientes", err.message || err);
    }
  }

  // ------------------ MASCOTAS --------------------

  async function registrarMascota(){
    const data = {
      nombre: document.getElementById("mas-nombre").value || "",
      raza: document.getElementById("mas-raza").value || "",
      edad: parseInt(document.getElementById("mas-edad").value || "0"),
      vacunas: document.getElementById("mas-vac").value || "",
      tipo: document.getElementById("mas-tipo").value || "",
      peso: parseFloat(document.getElementById("mas-peso").value || "0"),
      estado: document.getElementById("mas-estado").value || "",
      fechaIngreso: document.getElementById("mas-fecha").value || "",
      lugarOrigen: document.getElementById("mas-origen").value || "",
      genero: document.getElementById("mas-genero").value || "",
      ownerId: (function(v){ const n = parseInt(v); return isNaN(n) ? null : n; })(document.getElementById("mas-owner").value)
    };

    const url = BASE + "/MascotaController";
    const init = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    };

    try {
      logFetch(url, init);
      const resp = await fetch(url, init);
      console.log("[response status]", resp.status);
      const body = await safeJsonResponse(resp);
      console.log("[response body]", body);

      if(resp.ok){
        if(body && !body.__parseError && (body.id !== undefined || body.success !== undefined)){
          alert("Mascota registrada correctamente. ID: " + (body.id ?? body.success));
          cargarMascotas();
        } else if(body && body.__parseError){
          alert("Respuesta (no JSON) del servidor: " + body.__rawText);
          cargarMascotas();
        } else {
          alert("Registro completado (respuesta inesperada): " + JSON.stringify(body));
          cargarMascotas();
        }
      } else {
        showError("Error al registrar mascota", JSON.stringify(body));
      }
    } catch(err){
      showError("Error de red al registrar mascota", err.message || err);
    }
  }

  async function cargarMascotas(){
    const url = BASE + "/MascotaController";
    const init = { method: "GET" };
    try {
      logFetch(url, init);
      const resp = await fetch(url, init);
      console.log("[response status]", resp.status);
      const body = await safeJsonResponse(resp);
      console.log("[response body]", body);

      if(!resp.ok){
        showError("Error cargando mascotas", JSON.stringify(body));
        return;
      }

      if(body && body.__parseError){
        showError("Respuesta inesperada del servidor (no JSON)", body.__rawText);
        return;
      }

      const lista = Array.isArray(body) ? body : [];
      const tbody = document.querySelector("#tablaMascotas tbody");
      if(!tbody){
        console.warn("No se encontró #tablaMascotas tbody en el DOM");
        return;
      }
      tbody.innerHTML = "";
      lista.forEach(m => {
        tbody.innerHTML += `
          <tr>
            <td>${m.id ?? ""}</td>
            <td>${m.nombre ?? ""}</td>
            <td>${m.raza ?? ""}</td>
            <td>${m.edad ?? ""}</td>
            <td>${m.tipo ?? ""}</td>
            <td>${m.ownerId ?? "Sin dueño"}</td>
          </tr>
        `;
      });
    } catch(err){
      showError("Error de red al cargar mascotas", err.message || err);
    }
  }

  // expose functions to global (so your HTML onclick can call them)
  window.registrarCliente = registrarCliente;
  window.cargarClientes = cargarClientes;
  window.registrarMascota = registrarMascota;
  window.cargarMascotas = cargarMascotas;

  // auto-load tables on page load (optional)
  document.addEventListener('DOMContentLoaded', () => {
    // intenta cargar, pero ignora errores silenciosamente (los mostramos en consola)
    try { cargarClientes(); } catch(e){ console.warn(e); }
    try { cargarMascotas(); } catch(e){ console.warn(e); }
  });

})(); // end closure
