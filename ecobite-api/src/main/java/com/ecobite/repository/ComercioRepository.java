package com.ecobite.repository;

import com.ecobite.model.Comercio;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Time;
import java.util.List;
import java.util.NoSuchElementException;

@Repository
public class ComercioRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<Comercio> mapper = (rs, rowNum) -> {
        Time hora = rs.getTime("hora_cierre");
        return new Comercio(
                rs.getInt("id_comercio"),
                rs.getInt("id_usuario"),
                rs.getInt("id_zona"),
                rs.getInt("id_categoria"),
                rs.getString("nit"),
                rs.getString("razon_social"),
                rs.getString("direccion"),
                rs.getString("telefono"),
                hora != null ? hora.toLocalTime() : null,
                rs.getBoolean("verificado")
        );
    };

    public ComercioRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Comercio> listarTodos() {
        return jdbcTemplate.query(
                "SELECT id_comercio, id_usuario, id_zona, id_categoria, nit, razon_social, direccion, telefono, hora_cierre, verificado " +
                "FROM comercios ORDER BY id_comercio",
                mapper
        );
    }

    public Comercio buscarPorId(Integer id) {
        return jdbcTemplate.queryForObject(
                "SELECT id_comercio, id_usuario, id_zona, id_categoria, nit, razon_social, direccion, telefono, hora_cierre, verificado " +
                "FROM comercios WHERE id_comercio = ?",
                mapper,
                id
        );
    }

    public Comercio crear(Comercio comercio) {
        boolean verificado = comercio.getVerificado() != null ? comercio.getVerificado() : false;
        Time horaCierre = comercio.getHoraCierre() != null ? Time.valueOf(comercio.getHoraCierre()) : null;
        Integer id = jdbcTemplate.queryForObject(
                "INSERT INTO comercios (id_usuario, id_zona, id_categoria, nit, razon_social, direccion, telefono, hora_cierre, verificado) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id_comercio",
                Integer.class,
                comercio.getIdUsuario(),
                comercio.getIdZona(),
                comercio.getIdCategoria(),
                comercio.getNit(),
                comercio.getRazonSocial(),
                comercio.getDireccion(),
                comercio.getTelefono(),
                horaCierre,
                verificado
        );
        return buscarPorId(id);
    }

    public Comercio actualizar(Integer id, Comercio comercio) {
        boolean verificado = comercio.getVerificado() != null ? comercio.getVerificado() : false;
        Time horaCierre = comercio.getHoraCierre() != null ? Time.valueOf(comercio.getHoraCierre()) : null;
        int filas = jdbcTemplate.update(
                "UPDATE comercios SET id_usuario = ?, id_zona = ?, id_categoria = ?, nit = ?, razon_social = ?, " +
                "direccion = ?, telefono = ?, hora_cierre = ?, verificado = ? WHERE id_comercio = ?",
                comercio.getIdUsuario(),
                comercio.getIdZona(),
                comercio.getIdCategoria(),
                comercio.getNit(),
                comercio.getRazonSocial(),
                comercio.getDireccion(),
                comercio.getTelefono(),
                horaCierre,
                verificado,
                id
        );
        if (filas == 0) {
            throw new NoSuchElementException("Comercio no encontrado con id: " + id);
        }
        return buscarPorId(id);
    }

    public void eliminar(Integer id) {
        int filas = jdbcTemplate.update("DELETE FROM comercios WHERE id_comercio = ?", id);
        if (filas == 0) {
            throw new NoSuchElementException("Comercio no encontrado con id: " + id);
        }
    }
}