package com.ecobite.controller;

import com.ecobite.model.Zona;
import com.ecobite.repository.ZonaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/zonas")
public class ZonaController {

    private final ZonaRepository repository;

    public ZonaController(ZonaRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Zona> listar() {
        return repository.listarTodas();
    }

    @GetMapping("/{id}")
    public Zona obtenerPorId(@PathVariable Integer id) {
        return repository.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<Zona> crear(@RequestBody Zona zona) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.crear(zona));
    }

    @PutMapping("/{id}")
    public Zona actualizar(@PathVariable Integer id, @RequestBody Zona zona) {
        return repository.actualizar(id, zona);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        repository.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
