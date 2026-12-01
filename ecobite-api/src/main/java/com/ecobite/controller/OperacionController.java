package com.ecobite.controller;

import com.ecobite.repository.OperacionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/operaciones")
public class OperacionController {

    private final OperacionRepository repository;

    public OperacionController(OperacionRepository repository) {
        this.repository = repository;
    }

    @GetMapping("/ordenes")
    public Object listarOrdenes() {
        return repository.listarOrdenes();
    }

    @PostMapping("/reservar")
    public ResponseEntity<Object> reservar(@RequestBody ReservaRequest req) {
        Object orden = repository.reservarLote(
                req.getIdLote(),
                req.getIdUsuario(),
                req.getCantidad(),
                req.getMetodoPago()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(orden);
    }

    @PostMapping("/ordenes/{idOrden}/pagar")
    public Object pagar(@PathVariable Integer idOrden, @RequestBody(required = false) PagoRequest req) {
        String metodo = req != null ? req.getMetodoPago() : null;
        return repository.pagarOrden(idOrden, metodo);
    }

    @PostMapping("/precio-dinamico")
    public Object actualizarPrecio(@RequestBody PrecioDinamicoRequest req) {
        return repository.actualizarPrecioDinamico(req.getIdLote(), req.getPorcentajeDescuento());
    }

    @PostMapping("/confirmar-entrega")
    public Object confirmarEntrega(@RequestBody ConfirmarEntregaRequest req) {
        return repository.confirmarEntrega(req.getIdOrden(), req.getCodigoRetiro());
    }

    public static class ReservaRequest {
        private Integer idLote;
        private Integer idUsuario;
        private Integer cantidad;
        private String metodoPago;

        public Integer getIdLote() { return idLote; }
        public void setIdLote(Integer idLote) { this.idLote = idLote; }
        public Integer getIdUsuario() { return idUsuario; }
        public void setIdUsuario(Integer idUsuario) { this.idUsuario = idUsuario; }
        public Integer getCantidad() { return cantidad; }
        public void setCantidad(Integer cantidad) { this.cantidad = cantidad; }
        public String getMetodoPago() { return metodoPago; }
        public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }
    }

    public static class PagoRequest {
        private String metodoPago;

        public String getMetodoPago() { return metodoPago; }
        public void setMetodoPago(String metodoPago) { this.metodoPago = metodoPago; }
    }

    public static class PrecioDinamicoRequest {
        private Integer idLote;
        private BigDecimal porcentajeDescuento;

        public Integer getIdLote() { return idLote; }
        public void setIdLote(Integer idLote) { this.idLote = idLote; }
        public BigDecimal getPorcentajeDescuento() { return porcentajeDescuento; }
        public void setPorcentajeDescuento(BigDecimal porcentajeDescuento) { this.porcentajeDescuento = porcentajeDescuento; }
    }

    public static class ConfirmarEntregaRequest {
        private Integer idOrden;
        private String codigoRetiro;

        public Integer getIdOrden() { return idOrden; }
        public void setIdOrden(Integer idOrden) { this.idOrden = idOrden; }
        public String getCodigoRetiro() { return codigoRetiro; }
        public void setCodigoRetiro(String codigoRetiro) { this.codigoRetiro = codigoRetiro; }
    }
}