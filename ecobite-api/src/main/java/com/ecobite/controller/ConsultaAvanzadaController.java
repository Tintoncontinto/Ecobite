package com.ecobite.controller;

import com.ecobite.repository.ConsultaAvanzadaRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/consultas")
public class ConsultaAvanzadaController {

    private final ConsultaAvanzadaRepository repository;

    public ConsultaAvanzadaController(ConsultaAvanzadaRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/lotes-disponibles")
    public Object lotesDisponibles() {
        return repository.listarLotesDisponiblesVista();
    }

    @GetMapping("/ofertas-destacadas")
    public Object ofertasDestacadas() {
        return repository.listarOfertasDestacadas();
    }

    @GetMapping("/historial-precios")
    public Object historialPrecios() {
        return repository.listarHistorialPrecios();
    }

    @GetMapping("/lotes/{idLote}/historial-precios")
    public Object historialPorLote(@PathVariable Integer idLote) {
        return repository.listarHistorialPorLote(idLote);
    }

    @GetMapping("/resumen-impacto")
    public Object resumenImpacto() {
        return repository.listarResumenImpacto();
    }
}