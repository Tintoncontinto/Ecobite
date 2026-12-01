package com.ecobite.controller;

import com.ecobite.model.CategoriaComercio;
import com.ecobite.repository.CategoriaComercioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaComercioController {

    private final CategoriaComercioRepository repository;

    public CategoriaComercioController(CategoriaComercioRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<CategoriaComercio> listar() {
        return repository.listarTodas();
    }

    @GetMapping("/{id}")
    public CategoriaComercio obtenerPorId(@PathVariable Integer id) {
        return repository.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<CategoriaComercio> crear(@RequestBody CategoriaComercio categoria) {
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.crear(categoria));
    }

    @PutMapping("/{id}")
    public CategoriaComercio actualizar(@PathVariable Integer id, @RequestBody CategoriaComercio categoria) {
        return repository.actualizar(id, categoria);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        repository.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
