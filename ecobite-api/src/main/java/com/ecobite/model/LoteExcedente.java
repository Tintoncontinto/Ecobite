package com.ecobite.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class LoteExcedente {
    private Integer idLote;
    private Integer idComercio;
    private String titulo;
    private Integer pesoGramos;
    private Integer stockInicial;
    private Integer stockDisponible;
    private BigDecimal precioOriginal;
    private BigDecimal precioBase;
    private BigDecimal precioMinimo;
    private BigDecimal precioVigente;
    private LocalDateTime ventanaInicio;
    private LocalDateTime ventanaFin;
    private String estadoLote;

    public LoteExcedente() {}

    public LoteExcedente(Integer idLote, Integer idComercio, String titulo, Integer pesoGramos,
                         Integer stockInicial, Integer stockDisponible, BigDecimal precioOriginal,
                         BigDecimal precioBase, BigDecimal precioMinimo, BigDecimal precioVigente,
                         LocalDateTime ventanaInicio, LocalDateTime ventanaFin, String estadoLote) {
        this.idLote = idLote;
        this.idComercio = idComercio;
        this.titulo = titulo;
        this.pesoGramos = pesoGramos;
        this.stockInicial = stockInicial;
        this.stockDisponible = stockDisponible;
        this.precioOriginal = precioOriginal;
        this.precioBase = precioBase;
        this.precioMinimo = precioMinimo;
        this.precioVigente = precioVigente;
        this.ventanaInicio = ventanaInicio;
        this.ventanaFin = ventanaFin;
        this.estadoLote = estadoLote;
    }

    public Integer getIdLote() { return idLote; }
    public void setIdLote(Integer idLote) { this.idLote = idLote; }
    public Integer getIdComercio() { return idComercio; }
    public void setIdComercio(Integer idComercio) { this.idComercio = idComercio; }
    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }
    public Integer getPesoGramos() { return pesoGramos; }
    public void setPesoGramos(Integer pesoGramos) { this.pesoGramos = pesoGramos; }
    public Integer getStockInicial() { return stockInicial; }
    public void setStockInicial(Integer stockInicial) { this.stockInicial = stockInicial; }
    public Integer getStockDisponible() { return stockDisponible; }
    public void setStockDisponible(Integer stockDisponible) { this.stockDisponible = stockDisponible; }
    public BigDecimal getPrecioOriginal() { return precioOriginal; }
    public void setPrecioOriginal(BigDecimal precioOriginal) { this.precioOriginal = precioOriginal; }
    public BigDecimal getPrecioBase() { return precioBase; }
    public void setPrecioBase(BigDecimal precioBase) { this.precioBase = precioBase; }
    public BigDecimal getPrecioMinimo() { return precioMinimo; }
    public void setPrecioMinimo(BigDecimal precioMinimo) { this.precioMinimo = precioMinimo; }
    public BigDecimal getPrecioVigente() { return precioVigente; }
    public void setPrecioVigente(BigDecimal precioVigente) { this.precioVigente = precioVigente; }
    public LocalDateTime getVentanaInicio() { return ventanaInicio; }
    public void setVentanaInicio(LocalDateTime ventanaInicio) { this.ventanaInicio = ventanaInicio; }
    public LocalDateTime getVentanaFin() { return ventanaFin; }
    public void setVentanaFin(LocalDateTime ventanaFin) { this.ventanaFin = ventanaFin; }
    public String getEstadoLote() { return estadoLote; }
    public void setEstadoLote(String estadoLote) { this.estadoLote = estadoLote; }
}