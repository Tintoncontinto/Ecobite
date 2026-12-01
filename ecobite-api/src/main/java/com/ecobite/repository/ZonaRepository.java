package com.ecobite.repository;

import com.ecobite.model.Zona;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.NoSuchElementException;

@Repository
public class ZonaRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<Zona> mapper = (rs, rowNum) -> new Zona(
            rs.getInt("id_zona"),
            rs.getString("nombre"),
            rs.getString("localidad")
    );

    public ZonaRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Zona> listarTodas() {
        return jdbcTemplate.query("SELECT id_zona, nombre, localidad FROM zonas ORDER BY id_zona", mapper);
    }

    public Zona buscarPorId(Integer id) {
        return jdbcTemplate.queryForObject(
                "SELECT id_zona, nombre, localidad FROM zonas WHERE id_zona = ?",
                mapper,
                id
        );
    }

    public Zona crear(Zona zona) {
        Integer id = jdbcTemplate.queryForObject(
                "INSERT INTO zonas (nombre, localidad) VALUES (?, ?) RETURNING id_zona",
                Integer.class,
                zona.getNombre(),
                zona.getLocalidad()
        );
        zona.setIdZona(id);
        return zona;
    }

    public Zona actualizar(Integer id, Zona zona) {
        int filas = jdbcTemplate.update(
                "UPDATE zonas SET nombre = ?, localidad = ? WHERE id_zona = ?",
                zona.getNombre(),
                zona.getLocalidad(),
                id
        );
        if (filas == 0) {
            throw new NoSuchElementException("Zona no encontrada con id: " + id);
        }
        zona.setIdZona(id);
        return zona;
    }

    public void eliminar(Integer id) {
        int filas = jdbcTemplate.update("DELETE FROM zonas WHERE id_zona = ?", id);
        if (filas == 0) {
            throw new NoSuchElementException("Zona no encontrada con id: " + id);
        }
    }
}
