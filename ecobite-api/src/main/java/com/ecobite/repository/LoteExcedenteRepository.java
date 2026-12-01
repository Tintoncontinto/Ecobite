package com.ecobite.repository;

import com.ecobite.model.LoteExcedente;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.List;
import java.util.NoSuchElementException;

@Repository
public class LoteExcedenteRepository {

    private final JdbcTemplate jdbcTemplate;

    private final RowMapper<LoteExcedente> mapper = (rs, rowNum) -> {
        Timestamp inicio = rs.getTimestamp("ventana_inicio");
        Timestamp fin = rs.getTimestamp("ventana_fin");
        return new LoteExcedente(
                rs.getInt("id_lote"),
                rs.getInt("id_comercio"),
                rs.getString("titulo"),
                rs.getInt("peso_gramos"),
                rs.getInt("stock_inicial"),
                rs.getInt("stock_disponible"),
                rs.getBigDecimal("precio_original"),
                rs.getBigDecimal("precio_base"),
                rs.getBigDecimal("precio_minimo"),
                rs.getBigDecimal("precio_vigente"),
                inicio != null ? inicio.toLocalDateTime() : null,
                fin != null ? fin.toLocalDateTime() : null,
                rs.getString("estado_lote")
        );
    };

    public LoteExcedenteRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<LoteExcedente> listarTodos() {
        return jdbcTemplate.query(
                "SELECT id_lote, id_comercio, titulo, peso_gramos, stock_inicial, stock_disponible, " +
                "precio_original, precio_base, precio_minimo, precio_vigente, ventana_inicio, ventana_fin, estado_lote " +
                "FROM lotes_excedentes ORDER BY id_lote",
                mapper
        );
    }

    public LoteExcedente buscarPorId(Integer id) {
        return jdbcTemplate.queryForObject(
                "SELECT id_lote, id_comercio, titulo, peso_gramos, stock_inicial, stock_disponible, " +
                "precio_original, precio_base, precio_minimo, precio_vigente, ventana_inicio, ventana_fin, estado_lote " +
                "FROM lotes_excedentes WHERE id_lote = ?",
                mapper,
                id
        );
    }

    public LoteExcedente crear(LoteExcedente lote) {
        Integer stockDisp = lote.getStockDisponible() != null ? lote.getStockDisponible() : lote.getStockInicial();
        BigDecimal precioVig = lote.getPrecioVigente() != null ? lote.getPrecioVigente() : lote.getPrecioBase();
        String estado = lote.getEstadoLote() != null ? lote.getEstadoLote() : "ACTIVO";
        Timestamp inicio = lote.getVentanaInicio() != null ? Timestamp.valueOf(lote.getVentanaInicio()) : null;
        Timestamp fin = lote.getVentanaFin() != null ? Timestamp.valueOf(lote.getVentanaFin()) : null;

        Integer id = jdbcTemplate.queryForObject(
                "INSERT INTO lotes_excedentes (id_comercio, titulo, peso_gramos, stock_inicial, stock_disponible, " +
                "precio_original, precio_base, precio_minimo, precio_vigente, ventana_inicio, ventana_fin, estado_lote) " +
                "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id_lote",
                Integer.class,
                lote.getIdComercio(),
                lote.getTitulo(),
                lote.getPesoGramos(),
                lote.getStockInicial(),
                stockDisp,
                lote.getPrecioOriginal(),
                lote.getPrecioBase(),
                lote.getPrecioMinimo(),
                precioVig,
                inicio,
                fin,
                estado
        );
        return buscarPorId(id);
    }

    public LoteExcedente actualizar(Integer id, LoteExcedente lote) {
        Timestamp inicio = lote.getVentanaInicio() != null ? Timestamp.valueOf(lote.getVentanaInicio()) : null;
        Timestamp fin = lote.getVentanaFin() != null ? Timestamp.valueOf(lote.getVentanaFin()) : null;
        String estado = lote.getEstadoLote() != null ? lote.getEstadoLote() : "ACTIVO";

        int filas = jdbcTemplate.update(
                "UPDATE lotes_excedentes SET id_comercio = ?, titulo = ?, peso_gramos = ?, stock_inicial = ?, " +
                "stock_disponible = ?, precio_original = ?, precio_base = ?, precio_minimo = ?, precio_vigente = ?, " +
                "ventana_inicio = ?, ventana_fin = ?, estado_lote = ? WHERE id_lote = ?",
                lote.getIdComercio(),
                lote.getTitulo(),
                lote.getPesoGramos(),
                lote.getStockInicial(),
                lote.getStockDisponible(),
                lote.getPrecioOriginal(),
                lote.getPrecioBase(),
                lote.getPrecioMinimo(),
                lote.getPrecioVigente(),
                inicio,
                fin,
                estado,
                id
        );
        if (filas == 0) {
            throw new NoSuchElementException("Lote no encontrado con id: " + id);
        }
        return buscarPorId(id);
    }

    public void eliminar(Integer id) {
        int filas = jdbcTemplate.update("DELETE FROM lotes_excedentes WHERE id_lote = ?", id);
        if (filas == 0) {
            throw new NoSuchElementException("Lote no encontrado con id: " + id);
        }
    }
}