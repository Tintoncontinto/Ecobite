package com.ecobite.controller;

import com.ecobite.model.LoteExcedente;
import com.ecobite.repository.LoteExcedenteRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/lotes")
public class LoteExcedenteController {

    private final LoteExcedenteRepository repository;

    public LoteExcedenteController(LoteExcedenteRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<LoteExcedente> listar() {
        return repository.listarTodos();
    }

    @GetMapping("/{id}")
    public LoteExcedente obtenerPorId(@PathVariable Integer id) {
        return repository.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<LoteExcedente> crear(@RequestBody LoteExcedente lote) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.crear(lote));
    }

    @PutMapping("/{id}")
    public LoteExcedente actualizar(@PathVariable Integer id, @RequestBody LoteExcedente lote) {
        return repository.actualizar(id, lote);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        repository.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}