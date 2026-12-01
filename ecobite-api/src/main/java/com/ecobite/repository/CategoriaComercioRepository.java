package com.ecobite.repository;

import com.ecobite.model.CategoriaComercio;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.NoSuchElementException;

@Repository
public class CategoriaComercioRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<CategoriaComercio> mapper = (rs, rowNum) -> new CategoriaComercio(
            rs.getInt("id_categoria"),
            rs.getString("nombre"),
            rs.getString("descripcion")
    );

    public CategoriaComercioRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<CategoriaComercio> listarTodas() {
        return jdbcTemplate.query(
                "SELECT id_categoria, nombre, descripcion FROM categorias_comercio ORDER BY id_categoria",
                mapper
        );
    }

    public CategoriaComercio buscarPorId(Integer id) {
        return jdbcTemplate.queryForObject(
                "SELECT id_categoria, nombre, descripcion FROM categorias_comercio WHERE id_categoria = ?",
                mapper,
                id
        );
    }

    public CategoriaComercio crear(CategoriaComercio categoria) {
        Integer id = jdbcTemplate.queryForObject(
                "INSERT INTO categorias_comercio (nombre, descripcion) VALUES (?, ?) RETURNING id_categoria",
                Integer.class,
                categoria.getNombre(),
                categoria.getDescripcion()
        );
        categoria.setIdCategoria(id);
        return categoria;
    }

    public CategoriaComercio actualizar(Integer id, CategoriaComercio categoria) {
        int filas = jdbcTemplate.update(
                "UPDATE categorias_comercio SET nombre = ?, descripcion = ? WHERE id_categoria = ?",
                categoria.getNombre(),
                categoria.getDescripcion(),
                id
        );
        if (filas == 0) {
            throw new NoSuchElementException("Categoria no encontrada con id: " + id);
        }
        categoria.setIdCategoria(id);
        return categoria;
    }

    public void eliminar(Integer id) {
        int filas = jdbcTemplate.update("DELETE FROM categorias_comercio WHERE id_categoria = ?", id);
        if (filas == 0) {
            throw new NoSuchElementException("Categoria no encontrada con id: " + id);
        }
    }
}
