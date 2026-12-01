package com.ecobite.controller;

import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.sql.SQLException;
import java.util.Map;
import java.util.NoSuchElementException;

@RestControllerAdvice
public class ManejadorErrores {

    @ExceptionHandler({EmptyResultDataAccessException.class, NoSuchElementException.class})
    public ResponseEntity<Object> manejarNoEncontrado(Exception ex) {
        String mensaje = ex.getMessage() != null ? ex.getMessage() : "Recurso no encontrado";
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", mensaje));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Object> manejarConflictoIntegridad(DataIntegrityViolationException ex) {
        String mensaje = extraerMensajePostgreSQL(ex);
        return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of("error", mensaje));
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Object> manejarArgumentoInvalido(IllegalArgumentException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", ex.getMessage()));
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Object> manejarErrorBaseDatos(DataAccessException ex) {
        Throwable causa = ex.getMostSpecificCause();
        if (causa instanceof SQLException sqlEx) {
            String sqlState = sqlEx.getSQLState();
            if ("P0001".equals(sqlState)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", limpiarMensajePostgres(sqlEx.getMessage())));
            }
            if (sqlState != null && sqlState.startsWith("23")) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", limpiarMensajePostgres(sqlEx.getMessage())));
            }
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error interno en base de datos: " + extraerMensajePostgreSQL(ex)));
    }

    private String extraerMensajePostgreSQL(DataAccessException ex) {
        Throwable causa = ex.getMostSpecificCause();
        String msg = causa != null && causa.getMessage() != null ? causa.getMessage() : ex.getMessage();
        return limpiarMensajePostgres(msg);
    }

    private String limpiarMensajePostgres(String msg) {
        if (msg == null) return "Error al procesar la solicitud";
        int idxWhere = msg.indexOf("\n  Where:");
        if (idxWhere != -1) {
            msg = msg.substring(0, idxWhere);
        }
        return msg.replace("ERROR: ", "").trim();
    }
}