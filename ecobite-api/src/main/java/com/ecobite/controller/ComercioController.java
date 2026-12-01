package com.ecobite.controller;

import com.ecobite.model.Comercio;
import com.ecobite.repository.ComercioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/comercios")
public class ComercioController {

    private final ComercioRepository repository;

    public ComercioController(ComercioRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Comercio> listar() {
        return repository.listarTodos();
    }

    @GetMapping("/{id}")
    public Comercio obtenerPorId(@PathVariable Integer id) {
        return repository.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<Comercio> crear(@RequestBody Comercio comercio) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.crear(comercio));
    }

    @PutMapping("/{id}")
    public Comercio actualizar(@PathVariable Integer id, @RequestBody Comercio comercio) {
        return repository.actualizar(id, comercio);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        repository.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}