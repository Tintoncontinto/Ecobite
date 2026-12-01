package com.ecobite.repository;

import com.ecobite.model.Usuario;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.Timestamp;
import java.util.List;
import java.util.NoSuchElementException;

@Repository
public class UsuarioRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<Usuario> mapper = (rs, rowNum) -> {
        Timestamp ts = rs.getTimestamp("fecha_registro");
        return new Usuario(
                rs.getInt("id_usuario"),
                rs.getString("nombre_completo"),
                rs.getString("email"),
                rs.getString("password_hash"),
                rs.getString("telefono"),
                rs.getString("rol"),
                rs.getBoolean("activo"),
                ts != null ? ts.toLocalDateTime() : null
        );
    };

    public UsuarioRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Usuario> listarTodos() {
        return jdbcTemplate.query(
                "SELECT id_usuario, nombre_completo, email, password_hash, telefono, rol, activo, fecha_registro " +
                "FROM usuarios ORDER BY id_usuario",
                mapper
        );
    }

    public Usuario buscarPorId(Integer id) {
        return jdbcTemplate.queryForObject(
                "SELECT id_usuario, nombre_completo, email, password_hash, telefono, rol, activo, fecha_registro " +
                "FROM usuarios WHERE id_usuario = ?",
                mapper,
                id
        );
    }

    public Usuario crear(Usuario usuario) {
        boolean activo = usuario.getActivo() != null ? usuario.getActivo() : true;
        Integer id = jdbcTemplate.queryForObject(
                "INSERT INTO usuarios (nombre_completo, email, password_hash, telefono, rol, activo) " +
                "VALUES (?, ?, ?, ?, ?, ?) RETURNING id_usuario",
                Integer.class,
                usuario.getNombreCompleto(),
                usuario.getEmail(),
                usuario.getPasswordHash(),
                usuario.getTelefono(),
                usuario.getRol(),
                activo
        );
        return buscarPorId(id);
    }

    public Usuario actualizar(Integer id, Usuario usuario) {
        boolean activo = usuario.getActivo() != null ? usuario.getActivo() : true;
        int filas = jdbcTemplate.update(
                "UPDATE usuarios SET nombre_completo = ?, email = ?, password_hash = ?, telefono = ?, rol = ?, activo = ? " +
                "WHERE id_usuario = ?",
                usuario.getNombreCompleto(),
                usuario.getEmail(),
                usuario.getPasswordHash(),
                usuario.getTelefono(),
                usuario.getRol(),
                activo,
                id
        );
        if (filas == 0) {
            throw new NoSuchElementException("Usuario no encontrado con id: " + id);
        }
        return buscarPorId(id);
    }

    public void eliminar(Integer id) {
        int filas = jdbcTemplate.update("DELETE FROM usuarios WHERE id_usuario = ?", id);
        if (filas == 0) {
            throw new NoSuchElementException("Usuario no encontrado con id: " + id);
        }
    }
}